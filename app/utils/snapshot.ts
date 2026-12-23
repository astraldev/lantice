import * as v from 'valibot'
import type {
  LocalAccount,
  PracticeSessionRecord,
  SkippedWordEntry,
} from '~~/shared/types/account'

/** Everything one profile stores on a device. */
export interface ProfileSnapshot {
  /** Profile and preferences. */
  account: LocalAccount
  /** Story progress. */
  sessions: PracticeSessionRecord[]
  /** Saved words. */
  skippedWords: SkippedWordEntry[]
}

const text = v.pipe(v.string(), v.maxLength(2000))
const amount = v.pipe(v.number(), v.finite(), v.minValue(0))
const level = v.picklist(['A1', 'A2', 'B1', 'B2'])

const snapshotSchema = v.object({
  account: v.object({
    id: text,
    displayName: text,
    targetLanguage: text,
    cefrLevel: level,
    preferences: v.object({ strictAccents: v.boolean(), showWordSlots: v.boolean() }),
    createdAtMs: amount,
    updatedAtMs: amount,
  }),
  sessions: v.array(
    v.object({
      id: text,
      accountId: text,
      storyId: text,
      storyTitle: text,
      language: text,
      level,
      sentenceIndex: amount,
      sentenceCount: amount,
      wordIndex: amount,
      activeDurationMs: amount,
      completed: v.boolean(),
      finishedOnce: v.optional(v.boolean()),
      skippedKeys: v.optional(v.array(text)),
      correctChars: v.optional(amount),
      totalTypedChars: v.optional(amount),
      updatedAtMs: amount,
    }),
  ),
  skippedWords: v.array(
    v.object({
      id: text,
      accountId: text,
      language: text,
      word: text,
      gloss: text,
      sourceSentence: text,
      skipCount: amount,
      updatedAtMs: amount,
    }),
  ),
})

/** Read a snapshot from JSON. Throws when the shape is not a profile snapshot. */
export function parseSnapshot(json: string): ProfileSnapshot {
  return v.parse(snapshotSchema, JSON.parse(json))
}

/** Combine two profiles into the local one, keeping the furthest progress of each. */
export function mergeSnapshots(
  local: ProfileSnapshot | null,
  incoming: ProfileSnapshot,
): ProfileSnapshot {
  if (!local) return incoming

  const accountId = local.account.id
  const isSameProfile = incoming.account.id === accountId
  const isIncomingNewer = incoming.account.updatedAtMs > local.account.updatedAtMs

  const sessions = new Map(local.sessions.map((item) => [item.storyId, item]))
  for (const item of incoming.sessions) {
    const own = sessions.get(item.storyId)
    const latest = own && own.updatedAtMs >= item.updatedAtMs ? own : item
    sessions.set(item.storyId, {
      ...latest,
      id: `${accountId}:${item.storyId}`,
      accountId,
      finishedOnce: [own, item].some((entry) => entry?.completed || entry?.finishedOnce),
    })
  }

  const words = new Map(
    local.skippedWords.map((item) => [formatWordId(accountId, item), item]),
  )
  for (const item of incoming.skippedWords) {
    const id = formatWordId(accountId, item)
    const own = words.get(id)
    const latest = own && own.updatedAtMs >= item.updatedAtMs ? own : item
    words.set(id, {
      ...latest,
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

function formatWordId(accountId: string, entry: SkippedWordEntry): string {
  return `${accountId}:${entry.language}:${entry.word.toLocaleLowerCase()}`
}
