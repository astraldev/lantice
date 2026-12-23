import { millisecondsInMinute } from 'date-fns/constants'

/** Inputs for computing words per minute over an active practice session. */
export interface WordsPerMinuteOptions {
  /** Finished words, without the skipped ones. */
  wordCount: number
  /** Active elapsed duration in milliseconds, excluding pauses. */
  activeDurationMs: number
}

/** Inputs for computing character typing accuracy. */
export interface AccuracyPercentOptions {
  /** Number of correctly matched characters typed so far. */
  correctChars: number
  /** Total keystrokes evaluated, including typos. */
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
