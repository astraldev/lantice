import { millisecondsInMinute } from 'date-fns/constants'

/** What the words per minute are counted from. */
interface WordsPerMinuteOptions {
  /** Finished words, without the skipped ones. */
  wordCount: number
  /** Practice time in milliseconds, without pauses. */
  activeDurationMs: number
}

/** What the accuracy is counted from. */
interface AccuracyPercentOptions {
  /** Characters typed correctly. */
  correctChars: number
  /** All keystrokes, typos included. */
  totalTypedChars: number
}

/** Compute rounded words per minute from whole words, so it fits languages with short words. */
export function calculateWordsPerMinute(options: WordsPerMinuteOptions): number {
  const minutes = options.activeDurationMs / millisecondsInMinute
  if (minutes <= 0) {
    return 0
  }
  return Math.round(options.wordCount / minutes)
}

/** Compute rounded typing accuracy from 0 to 100, defaulting to 100 before input starts. */
export function calculateAccuracyPercent(options: AccuracyPercentOptions): number {
  if (options.totalTypedChars <= 0) {
    return 100
  }
  return Math.round((options.correctChars / options.totalTypedChars) * 100)
}

export interface TypedShare {
  /** Words in the sentence or story. */
  wordCount: number
  /** Words that were skipped. */
  skippedCount: number
}

/** Confetti is for typing at least 60% of the words. */
export function deservesConfetti({ wordCount, skippedCount }: TypedShare): boolean {
  return wordCount - skippedCount >= wordCount * 0.6
}
