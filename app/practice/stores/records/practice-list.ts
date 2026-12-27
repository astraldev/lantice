import type { WordOutcome } from '#shared/types/word'

/** Where a missed word stands. A word that was never missed has none. */
export interface WordListing {
  /** Times typed without help since the word was last missed. */
  typedCount?: number
  /** It was missed once while known. The next miss puts it on the list. */
  missedOnce?: boolean
  /** Time it left the list. A word without one is on the list. */
  practicedAtMs?: number
}

interface FinishedTyping {
  outcome: WordOutcome
  /** Whether the word was ever typed without help. */
  isKnown: boolean
  nowMs: number
  /** Times to type a listed word without help, in a row, before it leaves the list. */
  typingsToClear: number
}

/**
 * Follow a word on the practice list. The first miss puts a new word on it, the second a known one.
 * A clean typing forgets the first miss, and enough of them in a row take a word off the list.
 * Undefined when nothing changes.
 */
export function updateListing(
  previous: WordListing | undefined,
  finished: FinishedTyping,
): WordListing | undefined {
  const { outcome, isKnown, nowMs, typingsToClear } = finished
  const isListed = previous !== undefined && previous.practicedAtMs === undefined

  if (outcome !== 'typed') {
    const isForgiven = isKnown && !isListed && !previous?.missedOnce
    return {
      typedCount: 0,
      missedOnce: isForgiven,
      practicedAtMs: isForgiven ? nowMs : undefined,
    }
  }
  if (!isListed) {
    return previous?.missedOnce ? { ...previous, missedOnce: false } : undefined
  }
  const typedCount = (previous.typedCount ?? 0) + 1
  return { typedCount, practicedAtMs: typedCount < typingsToClear ? undefined : nowMs }
}
