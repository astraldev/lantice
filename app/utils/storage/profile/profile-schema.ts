import * as v from 'valibot'

import { CEFR_LEVELS } from '#shared/data/cefr-levels'
import { SUPPORTED_LANGUAGES } from '#shared/data/languages'

const text = v.pipe(v.string(), v.maxLength(2000))
const amount = v.pipe(v.number(), v.finite(), v.minValue(0))
const level = v.picklist(CEFR_LEVELS.map((entry) => entry.code))
const direction = v.picklist(['from-english', 'to-english'])
const languageCode = v.picklist(SUPPORTED_LANGUAGES.map((entry) => entry.code))

const preferencesSchema = v.object({
  /** Accents must be typed exactly. */
  strictAccents: v.boolean(),
  /** Words still to type show a slot as wide as the word. */
  showWordSlots: v.boolean(),
  /** The clock is shown during a story. */
  showTimer: v.optional(v.boolean(), true),
})

const accountSchema = v.object({
  id: text,
  displayName: text,
  /** Where the person practices, such as at home. */
  place: v.optional(text),
  /** Age group, such as 25 to 34. */
  ageRange: v.optional(text),
  preferences: preferencesSchema,
  /** Time of the last reset. Every device deletes progress and words saved before it. */
  progressResetAtMs: v.optional(amount),
  createdAtMs: amount,
  updatedAtMs: amount,
})

const sessionSchema = v.object({
  /** `${accountId}:${progress key}`. */
  id: text,
  accountId: text,
  storyId: text,
  /** Direction that was typed. Records without one are `from-english`. */
  direction: v.optional(direction),
  storyTitle: text,
  language: text,
  level,
  sentenceIndex: amount,
  sentenceCount: amount,
  wordIndex: amount,
  /** Practice time without pauses. */
  activeDurationMs: amount,
  completed: v.boolean(),
  /** The story was finished once, even if it was started again since. */
  finishedOnce: v.optional(v.boolean()),
  /** Skipped words as `${sentenceIndex}:${wordIndex}`. */
  skippedKeys: v.optional(v.array(text)),
  /** Words with at least half of their letters shown, in the same form. */
  weakKeys: v.optional(v.array(text)),
  /**
   * Each word of the practiced language that was ever typed without help in this story, in
   * lower case.
   */
  typedWords: v.optional(v.array(text)),
  correctChars: v.optional(amount),
  /** All keystrokes, typos included, and the missing letters of skipped words. */
  totalTypedChars: v.optional(amount),
  updatedAtMs: amount,
})

const skippedWordSchema = v.object({
  /** `${accountId}:${language}:${lowercase word}`. */
  id: text,
  accountId: text,
  language: text,
  word: text,
  gloss: text,
  sourceSentence: text,
  skipCount: amount,
  /** Times the Show letter button filled in at least half of the letters. */
  weakCount: v.optional(amount, 0),
  /** Times typed without help since the word was last missed. */
  typedCount: v.optional(amount, 0),
  /** Time it left the list, after enough typings without help. */
  practicedAtMs: v.optional(amount),
  updatedAtMs: amount,
})

const snapshotSchema = v.object({
  account: accountSchema,
  sessions: v.array(sessionSchema),
  skippedWords: v.array(skippedWordSchema),
  /** The chosen course. A device without a profile takes it over. */
  course: v.optional(
    v.object({ language: languageCode, level, direction: v.optional(direction) }),
  ),
  /** Lets a paired device find this one again. Never written to a backup file. */
  syncSecret: v.optional(text),
})

export type AccountPreferences = v.InferOutput<typeof preferencesSchema>
export type LocalAccount = v.InferOutput<typeof accountSchema>
export type PracticeSessionRecord = v.InferOutput<typeof sessionSchema>
export type SkippedWordEntry = v.InferOutput<typeof skippedWordSchema>
/** A whole profile, as copied between devices and written to a backup file. */
export type ProfileSnapshot = v.InferOutput<typeof snapshotSchema>

export const DEFAULT_PREFERENCES: AccountPreferences = {
  strictAccents: false,
  showWordSlots: true,
  showTimer: true,
}

/** Parse a profile from JSON. Throws when the JSON is not a profile. */
export function parseSnapshot(json: string): ProfileSnapshot {
  return v.parse(snapshotSchema, JSON.parse(json))
}
