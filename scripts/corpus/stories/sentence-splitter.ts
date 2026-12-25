import { ENGLISH } from '#shared/data/languages.ts'
import type { AlignedSentence, Story, TargetWordToken } from '#shared/types/corpus.ts'
import { SentenceTokenizer } from '#shared/utils/tokenizer/sentence-tokenizer.ts'

import { pairSentences } from './sentence-pairing.ts'
import type { SentencePair } from './sentence-pairing.ts'

/** Opening quotes and brackets, such as `「` or `«`. */
const OPENING_PUNCT = /[\p{Ps}\p{Pi}]+(?=\s*$)/u
/** Closing quotes and brackets, such as `」` or `»`. */
const CLOSING_PUNCT = /^[\p{Pe}\p{Pf}]+/u

/** Closing mark of each opening quote, so a quoted passage stays in one sentence. */
const QUOTE_CLOSERS = new Map([
  ['"', '"'],
  ['“', '”'],
  ['„', '“'],
  ['«', '»'],
  ['「', '」'],
  ['『', '』'],
])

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
