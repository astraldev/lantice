import { ENGLISH } from '../../shared/data/languages.ts'
import type { AlignedSentence, Story, TargetWordToken } from '../../shared/types/corpus.ts'
import { SentenceTokenizer } from '../../shared/utils/tokenizer/sentence-tokenizer.ts'

/** Opening quotes and brackets, such as `「` or `«`. */
const OPENING_PUNCT = /[\p{Ps}\p{Pi}]+(?=\s*$)/u
/** Closing quotes and brackets, such as `」` or `»`. */
const CLOSING_PUNCT = /^[\p{Pe}\p{Pf}]+/u

/**
 * How sentences of the two languages pair up, after Gale and Church's aligner:
 * https://aclanthology.org/J93-1004/
 */
const PAIRING = {
  /**
   * How many English and translated sentences may pair, and what a pairing other than one to one
   * costs. A sentence that one side left out joins its neighbour.
   */
  shapes: [
    { english: 1, target: 1, cost: 0 },
    { english: 2, target: 1, cost: 2.3 },
    { english: 1, target: 2, cost: 2.3 },
    { english: 2, target: 2, cost: 4.4 },
    { english: 3, target: 1, cost: 4.4 },
    { english: 1, target: 3, cost: 4.4 },
  ],
  /** How much the length of a translation varies. */
  lengthVariance: 6.8,
  /** Cost of a pairing for each name or number that shows up on one side only. */
  sharedWordCost: 4,
} as const
/** Names and numbers, which a translation keeps as they are. */
const SHARED_WORD = /\p{Lu}[\p{L}\p{M}]{2,}|\d+/gu
/** Closing mark of each opening quote, so a quoted passage stays in one sentence. */
const QUOTE_CLOSERS = new Map([
  ['"', '"'],
  ['“', '”'],
  ['„', '“'],
  ['«', '»'],
  ['「', '」'],
  ['『', '』'],
])

/** Characters in a run of sentences, without the space around it. */
function countChars(texts: string[]): number {
  return texts.join('').trim().length
}

interface LanguageTools {
  sentences: Intl.Segmenter
  words: SentenceTokenizer
}

interface Piece {
  sourceText: string
  targetText: string
  tokens: TargetWordToken[]
}

type TextPair = Pick<Piece, 'sourceText' | 'targetText'>

interface PairingStep {
  cost: number
  /** Sentences of each side before this pairing. */
  from?: { english: number; target: number }
}

/** Splits lines longer than `maxChars` at sentence ends that both languages share. */
export class SentenceSplitter {
  private readonly maxChars: number
  private readonly tools = new Map<string, LanguageTools>()

  constructor(maxChars: number) {
    this.maxChars = maxChars
  }

  /** The story with its long lines split, and every sentence numbered again. */
  split(story: Story): Story {
    const sentences = story.sentences
      .flatMap((sentence) => this.splitSentence(sentence, story.language))
      .map((sentence, index) => ({ ...sentence, index }))
    return { ...story, sentences }
  }

  private splitSentence(sentence: AlignedSentence, language: string): AlignedSentence[] {
    if (this.measure(sentence) <= this.maxChars) {
      return [sentence]
    }
    const pieces = this.readPieces(sentence, language)
    if (!pieces) {
      return [sentence]
    }
    return this.joinPieces(pieces).map((piece) => ({ ...sentence, ...piece }))
  }

  private readPieces(sentence: AlignedSentence, language: string): Piece[] | undefined {
    const pairs = this.pairSentences(
      this.readSentences(sentence.sourceText, ENGLISH.code),
      this.readSentences(sentence.targetText, language),
    )
    if (pairs.length < 2) {
      return undefined
    }
    const pieces: Piece[] = []
    let start = 0
    for (const { sourceText, targetText } of pairs) {
      const words = this.readTools(language).words.tokenize(targetText)
      const tokens = sentence.tokens.slice(start, start + words.length)
      if (!words.length || words.some((word, n) => word.text !== tokens[n]?.text)) {
        return undefined
      }
      start += words.length
      pieces.push({ sourceText, targetText, tokens })
    }
    return start === sentence.tokens.length ? pieces : undefined
  }

  /** Pair the sentences of both sides by their lengths, joining those that have no partner. */
  private pairSentences(english: string[], target: string[]): TextPair[] {
    const ratio = countChars(target) / Math.max(countChars(english), 1)
    const englishWords = new Set(english.join('').match(SHARED_WORD))
    const shared = new Set(
      target
        .join('')
        .match(SHARED_WORD)
        ?.filter((word) => englishWords.has(word)),
    )
    const readShared = (texts: string[]) =>
      (texts.join('').match(SHARED_WORD) ?? []).filter((word) => shared.has(word))
    const steps: PairingStep[][] = Array.from({ length: english.length + 1 }, (_row, e) =>
      Array.from({ length: target.length + 1 }, (_step, t) => ({
        cost: e + t === 0 ? 0 : Infinity,
      })),
    )
    for (const [e, row] of steps.entries()) {
      for (const [t, step] of row.entries()) {
        for (const pairing of PAIRING.shapes) {
          const next = steps[e + pairing.english]?.[t + pairing.target]
          if (!next || step.cost === Infinity) {
            continue
          }
          const englishChars = countChars(english.slice(e, e + pairing.english))
          const gap = countChars(target.slice(t, t + pairing.target)) - englishChars * ratio
          const spread = gap / Math.sqrt(Math.max(englishChars, 1) * PAIRING.lengthVariance)
          const unmatched = this.countUnmatched(
            readShared(english.slice(e, e + pairing.english)),
            readShared(target.slice(t, t + pairing.target)),
          )
          const cost =
            step.cost +
            pairing.cost +
            (spread * spread) / 2 +
            unmatched * PAIRING.sharedWordCost
          if (cost < next.cost) {
            next.cost = cost
            next.from = { english: e, target: t }
          }
        }
      }
    }
    const pairs: TextPair[] = []
    let end = { english: english.length, target: target.length }
    for (let from = steps[end.english]?.[end.target]?.from; from;) {
      pairs.unshift({
        sourceText: english.slice(from.english, end.english).join(''),
        targetText: target.slice(from.target, end.target).join(''),
      })
      end = from
      from = steps[end.english]?.[end.target]?.from
    }
    return pairs
  }

  /** Words in either list that the other list lacks, counting repeats. */
  private countUnmatched(english: string[], target: string[]): number {
    const left = [...target]
    let unmatched = 0
    for (const word of english) {
      const index = left.indexOf(word)
      if (index === -1) {
        unmatched += 1
      } else {
        left.splice(index, 1)
      }
    }
    return unmatched + left.length
  }

  private joinPieces(pieces: Piece[]): Piece[] {
    const parts: Piece[] = []
    for (const piece of pieces) {
      const last = parts.at(-1)
      const joined = last && {
        sourceText: last.sourceText + piece.sourceText,
        targetText: last.targetText + piece.targetText,
        tokens: [...last.tokens, ...piece.tokens],
      }
      if (joined && this.measure(joined) <= this.maxChars) {
        parts[parts.length - 1] = joined
      } else {
        parts.push(piece)
      }
    }
    return parts.map((part) => ({
      sourceText: part.sourceText.trim(),
      targetText: part.targetText.trim(),
      tokens: part.tokens.map((token, index) => ({ ...token, index })),
    }))
  }

  private readSentences(text: string, language: string): string[] {
    const sentences = [...this.readTools(language).sentences.segment(text)].map(
      (part) => part.segment,
    )
    for (const [index, sentence] of sentences.entries()) {
      // The segmenter can leave an opening quote at the end of the sentence before it, and a
      // closing one at the start of the sentence after it.
      const opening = OPENING_PUNCT.exec(sentence)
      if (opening && index < sentences.length - 1) {
        sentences[index] =
          sentence.slice(0, opening.index) + sentence.slice(opening.index + opening[0].length)
        sentences[index + 1] = `${opening[0]}${sentences[index + 1]}`
      }
      const closing = CLOSING_PUNCT.exec(sentences[index] ?? '')?.[0]
      if (closing && index > 0) {
        sentences[index - 1] = `${sentences[index - 1] ?? ''}${closing}`
        sentences[index] = (sentences[index] ?? '').slice(closing.length)
      }
    }
    return this.joinQuotes(sentences.filter((sentence) => sentence.trim()))
  }

  /** Join sentences that end inside a quote with the ones that finish it. */
  private joinQuotes(sentences: string[]): string[] {
    const joined: string[] = []
    const open: string[] = []
    for (const sentence of sentences) {
      if (open.length > 0 && joined.length > 0) {
        joined[joined.length - 1] += sentence
      } else {
        joined.push(sentence)
      }
      for (const char of sentence) {
        if (char === open.at(-1)) {
          open.pop()
        } else {
          const closer = QUOTE_CLOSERS.get(char)
          if (closer) {
            open.push(closer)
          }
        }
      }
    }
    return joined
  }

  private measure(piece: Pick<Piece, 'sourceText' | 'targetText'>): number {
    return Math.max(piece.sourceText.trim().length, piece.targetText.trim().length)
  }

  private readTools(language: string): LanguageTools {
    const known = this.tools.get(language)
    if (known) {
      return known
    }
    const tools = {
      sentences: new Intl.Segmenter(language, { granularity: 'sentence' }),
      words: new SentenceTokenizer({ language }),
    }
    this.tools.set(language, tools)
    return tools
  }
}
