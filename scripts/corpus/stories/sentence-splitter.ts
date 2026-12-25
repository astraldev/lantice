import { charIn, createRegExp, oneOrMore, whitespace } from 'magic-regexp'

import { ENGLISH } from '#shared/data/languages.ts'
import type { AlignedSentence, Story, TargetWordToken } from '#shared/types/corpus.ts'
import { SentenceTokenizer } from '#shared/utils/tokenizer/sentence-tokenizer.ts'

import { pairSentences } from './sentence-pairing.ts'
import type { SentencePair } from './sentence-pairing.ts'

/** Quotes and brackets that the segmenter can leave on the wrong side of a sentence end. */
const STRAY_MARKS = {
  opening: createRegExp(
    oneOrMore(charIn('“„‘‚«‹「『([（')).before(whitespace.times.any().at.lineEnd()),
  ),
  closing: createRegExp(oneOrMore(charIn('”’»›」』)]）')).at.lineStart()),
}

/** Closing mark of each opening quote, so a quoted passage stays in one sentence. */
const QUOTE_CLOSERS = new Map([
  ['"', '"'],
  ['“', '”'],
  ['„', '“'],
  ['‚', '‘'],
  ['«', '»'],
  ['「', '」'],
  ['『', '』'],
])

/** Find the closing marks that a text still needs, the innermost quote last. */
function findOpenQuotes(text: string): string[] {
  const open: string[] = []
  for (const char of text) {
    const closer = QUOTE_CLOSERS.get(char)
    if (char === open.at(-1)) {
      open.pop()
    } else if (closer) {
      open.push(closer)
    }
  }
  return open
}

interface LanguageTools {
  sentences: Intl.Segmenter
  words: SentenceTokenizer
}

interface Piece extends SentencePair {
  tokens: TargetWordToken[]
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
    const pairs = pairSentences(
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
      const opening = STRAY_MARKS.opening.exec(sentence)
      const before = sentences.slice(0, index).join('') + sentence.slice(0, opening?.index)
      // A `“` closes a quote that `„` opened, and opens one everywhere else.
      const closesQuote = findOpenQuotes(before).at(-1) === opening?.[0].charAt(0)
      if (opening && !closesQuote && index < sentences.length - 1) {
        sentences[index] =
          sentence.slice(0, opening.index) + sentence.slice(opening.index + opening[0].length)
        sentences[index + 1] = `${opening[0]}${sentences[index + 1]}`
      }
      const closing = STRAY_MARKS.closing.exec(sentences[index] ?? '')?.[0]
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
    for (const sentence of sentences) {
      if (findOpenQuotes(joined.at(-1) ?? '').length > 0) {
        joined[joined.length - 1] += sentence
      } else {
        joined.push(sentence)
      }
    }
    return joined
  }

  private measure(piece: SentencePair): number {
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
