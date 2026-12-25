import type { AlignedSentence } from '#shared/types/corpus'
import type { TextWord, WordOutcome } from '#shared/types/word'
import { formatWordKey, readSourceKey } from '#shared/utils/word-key'

interface TypingOptions {
  /** The word as it was typed. */
  typed: string
  /** The text's own word at that position. */
  expected: string
  /** Number of letters that the Show letter button filled in. */
  shownCount: number
}

/**
 * List the text's own words for `keys`, in reading order. Words of an alternative give the
 * word it replaced.
 */
export function listTextWords(
  sentences: readonly AlignedSentence[],
  keys: readonly string[],
): TextWord[] {
  const sourceKeys = new Set(keys.map(readSourceKey))
  return sentences.flatMap((sentence) =>
    sentence.tokens
      .map((token) => ({
        key: formatWordKey(sentence.index, token.index),
        sentenceIndex: sentence.index,
        word: token.text,
        gloss: token.gloss ?? '',
      }))
      .filter((item) => sourceKeys.has(item.key)),
  )
}

/**
 * Judge whether the person knows the word. Undefined after a little help, or for other
 * wording.
 */
export function judgeTyping(options: TypingOptions): WordOutcome | undefined {
  const { typed, expected, shownCount } = options
  if (shownCount * 2 >= typed.length) {
    return 'weak'
  }
  return shownCount === 0 && typed === expected ? 'typed' : undefined
}
