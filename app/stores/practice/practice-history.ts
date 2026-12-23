import { defineStore } from 'pinia'
import { computed } from 'vue'

import { useAccountRecords } from '~/stores/database/account-records'
import { practiceDb } from '~/stores/database/practice-db'
import { useAccountStore } from '~/stores/profile/account'
import type { PracticeSessionRecord } from '~/utils/storage/snapshot'

/** Saved progress in each story. */
export const usePracticeHistoryStore = defineStore('practiceHistory', () => {
  const accountStore = useAccountStore()
  const {
    records: sessions,
    isReady,
    save,
  } = useAccountRecords({
    list: (accountId) =>
      practiceDb.listByIndex('sessions', { index: 'by-account', value: accountId }),
    save: (record) => practiceDb.save('sessions', record),
  })

  const finishedIds = computed(
    () =>
      new Set(
        sessions.value
          .filter((item) => item.completed || item.finishedOnce)
          .map((item) => item.storyId),
      ),
  )

  /** Read saved progress in one story, waiting for the account to load first. */
  async function findSession(storyId: string): Promise<PracticeSessionRecord | undefined> {
    await accountStore.hydrate()
    return practiceDb.find('sessions', `${accountStore.accountId}:${storyId}`)
  }

  async function saveSession(
    record: Omit<PracticeSessionRecord, 'id' | 'accountId' | 'finishedOnce'>,
  ) {
    const { id: accountId } = await accountStore.ensureAccount()
    await save({
      ...record,
      id: `${accountId}:${record.storyId}`,
      accountId,
      finishedOnce: record.completed || finishedIds.value.has(record.storyId),
    })
  }

  return { sessions, finishedIds, isReady, findSession, saveSession }
})
