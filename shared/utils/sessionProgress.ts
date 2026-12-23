import type { AlignedSentence } from '../types/corpus'
import { formatWordKey } from './wordKey'

/** Saved cursor used to rebuild word states when a story is resumed. */
export interface SessionCursor {
  /** Zero-based index of the sentence to resume. */
  sentenceIndex: number
  /** Zero-based index of the word to resume. */
  wordIndex: number
  /** Keys of words that were skipped rather than typed. */
  skippedKeys: string[]
}

/** Return keys for every typed word before the cursor, or `null` when the cursor no longer fits the story. */
export function listTypedWordKeys(
  sentences: AlignedSentence[],
  cursor: SessionCursor,
): string[] | null {
  if (!sentences[cursor.sentenceIndex]?.tokens[cursor.wordIndex]) return null

  const skipped = new Set(cursor.skippedKeys)
  return sentences
    .slice(0, cursor.sentenceIndex + 1)
    .flatMap((sentence, sentenceIndex) =>
      sentence.tokens
        .filter((_, index) => sentenceIndex < cursor.sentenceIndex || index < cursor.wordIndex)
        .map((token) => formatWordKey(sentenceIndex, token.index)),
    )
    .filter((key) => !skipped.has(key))
}
