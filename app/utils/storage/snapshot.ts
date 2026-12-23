import * as v from 'valibot'

const text = v.pipe(v.string(), v.maxLength(2000))
const amount = v.pipe(v.number(), v.finite(), v.minValue(0))
const level = v.picklist(['A0', 'A1', 'A2', 'B1', 'B2'])

const preferencesSchema = v.object({
  /** Accents must be typed exactly. */
  strictAccents: v.boolean(),
  /** Upcoming words show how long they are. */
  showWordSlots: v.boolean(),
})

const accountSchema = v.object({
  id: text,
  displayName: text,
  /** Where the person practices, such as at home. */
  place: v.optional(text),
  /** Age group, such as 25 to 34. */
  ageRange: v.optional(text),
  preferences: preferencesSchema,
  createdAtMs: amount,
  updatedAtMs: amount,
})

const sessionSchema = v.object({
  /** `${accountId}:${storyId}`. */
  id: text,
  accountId: text,
  storyId: text,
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
  updatedAtMs: amount,
})

const snapshotSchema = v.object({
  account: accountSchema,
  sessions: v.array(sessionSchema),
  skippedWords: v.array(skippedWordSchema),
  /** Language and level in use, adopted by a device that has no profile yet. */
  course: v.optional(v.object({ language: text, level })),
})

export type AccountPreferences = v.InferOutput<typeof preferencesSchema>
export type LocalAccount = v.InferOutput<typeof accountSchema>
export type PracticeSessionRecord = v.InferOutput<typeof sessionSchema>
export type SkippedWordEntry = v.InferOutput<typeof skippedWordSchema>
/** Everything one profile stores on a device. */
export type ProfileSnapshot = v.InferOutput<typeof snapshotSchema>

/** Read a snapshot from JSON. Throws when the shape is not a profile snapshot. */
export function parseSnapshot(json: string): ProfileSnapshot {
  return v.parse(snapshotSchema, JSON.parse(json))
}

/** Build the storage key of a skipped word. */
export function formatWordId(
  accountId: string,
  entry: Pick<SkippedWordEntry, 'language' | 'word'>,
): string {
  return `${accountId}:${entry.language}:${entry.word.toLocaleLowerCase()}`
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
  const isSameProfile = incoming.account.id === accountId
  const isIncomingNewer = incoming.account.updatedAtMs > local.account.updatedAtMs

  const sessions = new Map(local.sessions.map((item) => [item.storyId, item]))
  for (const item of incoming.sessions) {
    const own = sessions.get(item.storyId)
    sessions.set(item.storyId, {
      ...pickLatest(own, item),
      id: `${accountId}:${item.storyId}`,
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

  return {
    account: isSameProfile && isIncomingNewer ? incoming.account : local.account,
    sessions: [...sessions.values()],
    skippedWords: [...words.values()],
  }
}

function pickLatest<T extends { updatedAtMs: number }>(own: T | undefined, other: T): T {
  return own && own.updatedAtMs >= other.updatedAtMs ? own : other
}
