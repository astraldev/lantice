import { union } from 'es-toolkit'
import { defineStore } from 'pinia'
import { computed } from 'vue'

import type { PlayableStory } from '#shared/types/corpus'
import { useAccountRecords } from '~/practice/stores/records/useAccountRecords'
import { useAccountStore } from '~/stores/profile/account'
import { practiceDb } from '~/utils/storage/practice-db'
import type { PracticeSessionRecord } from '~/utils/storage/profile/profile-schema'
import { formatProgressKey } from '~/utils/storage/profile/record-keys'

/** Progress to save. The store adds the rest of the record. */
type SessionDraft = Omit<PracticeSessionRecord, 'id' | 'accountId' | 'finishedOnce'>

/** The saved progress of every story. */
export const usePracticeHistoryStore = defineStore('practiceHistory', () => {
  const accountStore = useAccountStore()
  const {
    records: sessions,
    isReady,
    update,
  } = useAccountRecords({
    list: (accountId) =>
      practiceDb.listByIndex('sessions', { index: 'by-account', value: accountId }),
    update: (id, change) => practiceDb.update('sessions', id, change),
  })

  /** Progress keys of finished stories. */
  const finishedKeys = computed(
    () =>
      new Set(
        sessions.value
          .filter((item) => item.completed || item.finishedOnce)
          .map(formatProgressKey),
      ),
  )

  function isFinished(entry: Pick<PracticeSessionRecord, 'storyId' | 'direction'>) {
    return finishedKeys.value.has(formatProgressKey(entry))
  }

  function findSession(entry: Pick<PracticeSessionRecord, 'storyId' | 'direction'>) {
    const key = formatProgressKey(entry)
    return sessions.value.find((item) => formatProgressKey(item) === key)
  }

  /** Find the place where an unfinished story was left. */
  async function findPlace(story: PlayableStory) {
    await accountStore.hydrate()
    const key = formatProgressKey({ storyId: story.id, direction: story.direction })
    const saved = await practiceDb.find('sessions', `${accountStore.accountId}:${key}`)
    // A corpus update can split sentences, and a place saved before that points at the wrong
    // one.
    const isSameText = saved?.sentenceCount === story.sentences.length
    return isSameText && !saved.completed ? saved : undefined
  }

  async function writeSession(record: SessionDraft) {
    const { id: accountId } = await accountStore.ensureAccount()
    const id = `${accountId}:${formatProgressKey(record)}`
    await update(id, (previous) => ({
      ...record,
      id,
      accountId,
      // A restarted story keeps the words typed the first time.
      typedWords: union(previous?.typedWords ?? [], record.typedWords ?? []),
      finishedOnce: record.completed || previous?.completed || previous?.finishedOnce,
    }))
  }

  /** The newest progress of each story that is not written yet, by progress key. */
  const waiting = new Map<string, SessionDraft>()
  let isWriting = false

  /**
   * Save progress. Fast typing asks for a save before the last one is done, so only the newest
   * one waits. A queue of old ones would still be running when the page is closed.
   */
  async function saveSession(record: SessionDraft) {
    waiting.set(formatProgressKey(record), record)
    if (isWriting) {
      return
    }
    isWriting = true
    try {
      // The loop also reaches what is added while it runs.
      for (const [key, next] of waiting) {
        waiting.delete(key)
        await writeSession(next)
      }
    } finally {
      isWriting = false
    }
  }

  return { sessions, finishedKeys, isReady, isFinished, findSession, findPlace, saveSession }
})
