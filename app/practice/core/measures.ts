import {
  millisecondsInMinute,
  millisecondsInSecond,
  secondsInMinute,
} from 'date-fns/constants'

/** Keystrokes to count the accuracy from. */
interface Keystrokes {
  /** Characters typed correctly. */
  correctChars: number
  /** All keystrokes, typos included. */
  totalTypedChars: number
}

/** A sentence, a story or a round of words to measure. */
interface TypedText {
  /** Words asked for. */
  wordCount: number
  /** Words that were skipped. */
  skippedCount: number
  /** Practice time in milliseconds, without pauses. @default 0 */
  activeDurationMs?: number
}

/** Compute the typing accuracy from 0 to 100. It is 100 before anything is typed. */
export function calculateAccuracyPercent(keystrokes: Keystrokes): number {
  const { correctChars, totalTypedChars } = keystrokes
  return totalTypedChars > 0 ? Math.round((correctChars / totalTypedChars) * 100) : 100
}

/** Measure how much of a text was typed, and how fast. */
export function measureTyping(text: TypedText) {
  const typedCount = text.wordCount - text.skippedCount
  const minutes = (text.activeDurationMs ?? 0) / millisecondsInMinute
  return {
    typedCount,
    /** Counts whole words, not five letters each, to suit languages with short words. */
    wordsPerMinute: minutes > 0 ? Math.round(typedCount / minutes) : 0,
    /** At least 60% of the words were typed, which earns confetti. */
    isMostlyTyped: typedCount >= text.wordCount * 0.6,
  }
}

/** Split the time of one story into minutes and seconds. Leaves out minutes when there are none. */
export function splitStoryTime(durationMs: number) {
  const totalSeconds = Math.floor(durationMs / millisecondsInSecond)
  const minutes = Math.floor(totalSeconds / secondsInMinute)
  const seconds = { value: totalSeconds % secondsInMinute, suffix: ' s' }
  return minutes > 0 ? [{ value: minutes, suffix: ' min' }, seconds] : [seconds]
}
