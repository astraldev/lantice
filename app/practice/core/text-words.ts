import type { AlignedSentence } from '#shared/types/corpus'
import type { TextWord, WordOutcome } from '#shared/types/word'
import { formatWordKey, readSourceKey } from '#shared/utils/word-key'

interface TypingOptions {
  /** The word as it was typed. */
  typed: string
  /** Positions of the letters that the Show letter button filled in. */
  shownPositions: readonly number[]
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
 * Judge whether the person knows the word they typed. Undefined after a little help. Half of the
 * letters is a lot of help, and so are the first three, which mostly give away a longer word.
 */
export function judgeTyping(options: TypingOptions): WordOutcome | undefined {
  const { typed, shownPositions } = options
  if (shownPositions.length === 0) {
    return 'typed'
  }
  const isHalfShown = shownPositions.length * 2 >= typed.length
  const isStartShown = [0, 1, 2].every((position) => shownPositions.includes(position))
  return isHalfShown || isStartShown ? 'weak' : undefined
}
