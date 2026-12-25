import * as v from 'valibot'
import { CEFR_LEVELS, SUPPORTED_LANGUAGES } from '~~/shared/data/languages'

const text = v.pipe(v.string(), v.maxLength(2000))
const amount = v.pipe(v.number(), v.finite(), v.minValue(0))
const level = v.picklist(CEFR_LEVELS.map((entry) => entry.code))
const direction = v.picklist(['from-english', 'to-english'])
const languageCode = v.picklist(SUPPORTED_LANGUAGES.map((entry) => entry.code))

const preferencesSchema = v.object({
  /** Accents must be typed exactly. */
  strictAccents: v.boolean(),
  /** Upcoming words show how long they are. */
  showWordSlots: v.boolean(),
  /** A clock runs while a story is practiced. Profiles from before the switch keep it. */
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
  /** Progress and skipped words saved before this time were reset, on every device. */
  progressResetAtMs: v.optional(amount),
  createdAtMs: amount,
  updatedAtMs: amount,
})

const sessionSchema = v.object({
  /** `${accountId}:${progress key}`. */
  id: text,
  accountId: text,
  storyId: text,
  /** Side of the story that was typed. Missing means the translation. */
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
  /** Stays true while a finished story is played again. */
  finishedOnce: v.optional(v.boolean()),
  /** Skipped words as `${sentenceIndex}:${wordIndex}`. */
  skippedKeys: v.optional(v.array(text)),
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
  /** Times typed in full since it was last skipped. */
  typedCount: v.optional(amount, 0),
  /** Typed in full often enough after its last skip to leave the list. */
  practicedAtMs: v.optional(amount),
  updatedAtMs: amount,
})

const snapshotSchema = v.object({
  account: accountSchema,
  sessions: v.array(sessionSchema),
  skippedWords: v.array(skippedWordSchema),
  /** Language, level, and direction in use, adopted by a device that has no profile yet. */
  course: v.optional(
    v.object({ language: languageCode, level, direction: v.optional(direction) }),
  ),
  /** Lets a device that was just paired find this one again. Never part of a backup. */
  syncSecret: v.optional(text),
})

export type AccountPreferences = v.InferOutput<typeof preferencesSchema>
export type LocalAccount = v.InferOutput<typeof accountSchema>
export type PracticeSessionRecord = v.InferOutput<typeof sessionSchema>
export type SkippedWordEntry = v.InferOutput<typeof skippedWordSchema>
/** Everything one profile stores on a device. */
export type ProfileSnapshot = v.InferOutput<typeof snapshotSchema>

/** Name of a profile whose owner has not given one. */
export const DEFAULT_NAME = 'Learner'

/** Read a snapshot from JSON. Throws when the shape is not a profile snapshot. */
export function parseSnapshot(json: string): ProfileSnapshot {
  return v.parse(snapshotSchema, JSON.parse(json))
}

/** Tell apart the progress of a story in each direction. */
export function formatProgressKey(
  entry: Pick<PracticeSessionRecord, 'storyId' | 'direction'>,
): string {
  return entry.direction === 'to-english' ? `${entry.storyId}:en` : entry.storyId
}

/** Build the storage key of a skipped word. */
export function formatWordId(
  accountId: string,
  entry: Pick<SkippedWordEntry, 'language' | 'word'>,
): string {
  return `${accountId}:${entry.language}:${entry.word.toLocaleLowerCase()}`
}

/** True once someone has given a name, place or age range. */
export function hasDetails(account: LocalAccount): boolean {
  return account.displayName !== DEFAULT_NAME || Boolean(account.place ?? account.ageRange)
}

/** Keep the latest account, but not one that is newer only because it is still blank. */
function mergeAccounts(local: LocalAccount, incoming: LocalAccount): LocalAccount {
  const latest = pickLatest(local, incoming)
  const other = latest === local ? incoming : local
  const named = hasDetails(latest) ? latest : other
  return {
    ...latest,
    displayName: named.displayName,
    place: named.place,
    ageRange: named.ageRange,
    progressResetAtMs: readResetTime(local, incoming),
  }
}

/** The later reset of two accounts, so a reset on one device holds on the other. */
function readResetTime(local: LocalAccount, incoming: LocalAccount): number | undefined {
  const times = [local.progressResetAtMs, incoming.progressResetAtMs].filter(
    (time) => time !== undefined,
  )
  return times.length > 0 ? Math.max(...times) : undefined
}

/** Combine two profiles into the local one, keeping the latest progress of each. */
export function mergeSnapshots(
  local: ProfileSnapshot | null,
  incoming: ProfileSnapshot,
): ProfileSnapshot {
  if (!local) {
    return incoming
  }

  const accountId = local.account.id

  const sessions = new Map(local.sessions.map((item) => [formatProgressKey(item), item]))
  for (const item of incoming.sessions) {
    const key = formatProgressKey(item)
    const own = sessions.get(key)
    sessions.set(key, {
      ...pickLatest(own, item),
      id: `${accountId}:${key}`,
      accountId,
      finishedOnce: [own, item].some((entry) => entry?.completed || entry?.finishedOnce),
    })
  }

  const words = new Map(local.skippedWords.map((item) => [item.id, item]))
  for (const item of incoming.skippedWords) {
    const id = formatWordId(accountId, item)
    const own = words.get(id)
    words.set(id, {
      ...pickLatest(own, item),
      id,
      accountId,
      skipCount: Math.max(own?.skipCount ?? 0, item.skipCount),
    })
  }

  const account = { ...mergeAccounts(local.account, incoming.account), id: accountId }
  const resetAtMs = account.progressResetAtMs ?? 0
  return {
    account,
    sessions: [...sessions.values()].filter((item) => item.updatedAtMs > resetAtMs),
    skippedWords: [...words.values()].filter((item) => item.updatedAtMs > resetAtMs),
  }
}

function pickLatest<T extends { updatedAtMs: number }>(own: T | undefined, other: T): T {
  return own && own.updatedAtMs >= other.updatedAtMs ? own : other
}
