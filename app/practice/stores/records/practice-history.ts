import { useLocalStorage } from '@vueuse/core'
import { omit, union } from 'es-toolkit'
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

/** True for an unfinished story with a place to go on from. One that was started over has none. */
export function hasPlace(
  session: PracticeSessionRecord | undefined,
): session is PracticeSessionRecord {
  return Boolean(session && !session.completed && (session.sentenceIndex || session.wordIndex))
}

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
    await leftovers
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

  /**
   * The newest progress of each story that is not in the database yet, by progress key. Local
   * storage saves at once, so a page that is closed before the database is done loses nothing.
   */
  const unsaved = useLocalStorage<Record<string, SessionDraft>>(
    'unsaved-progress',
    {},
    { shallow: true, flush: 'sync' },
  )
  let isWriting = false

  function findUnsaved() {
    return Object.entries(unsaved.value)[0]
  }

  /**
   * Write the unsaved progress to the database. Fast typing asks for a save before the last one
   * is done, so only the newest one of each story waits.
   */
  async function writeUnsaved() {
    if (isWriting) {
      return
    }
    isWriting = true
    try {
      for (let next = findUnsaved(); next; next = findUnsaved()) {
        const [key, record] = next
        await writeSession(record)
        // A newer one may have come in during the write.
        if (unsaved.value[key] === record) {
          unsaved.value = omit(unsaved.value, [key])
        }
      }
    } finally {
      isWriting = false
    }
  }

  async function saveSession(record: SessionDraft) {
    unsaved.value = { ...unsaved.value, [formatProgressKey(record)]: record }
    await writeUnsaved()
  }

  // Progress that an earlier visit had no time to write.
  const leftovers = import.meta.client ? writeUnsaved() : undefined

  return { sessions, finishedKeys, isReady, isFinished, findSession, findPlace, saveSession }
})
