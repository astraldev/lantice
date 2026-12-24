import { defineStore } from 'pinia'
import { computed } from 'vue'

import { useAccountRecords } from '~/stores/database/account-records'
import { practiceDb } from '~/stores/database/practice-db'
import { useAccountStore } from '~/stores/profile/account'
import { formatProgressKey } from '~/utils/storage/snapshot'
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

  /** Progress keys of finished stories. */
  const finishedKeys = computed(
    () =>
      new Set(
        sessions.value
          .filter((item) => item.completed || item.finishedOnce)
          .map(formatProgressKey),
      ),
  )

  /** Read saved progress by its key, waiting for the account to load first. */
  async function findSession(key: string) {
    await accountStore.hydrate()
    return practiceDb.find('sessions', `${accountStore.accountId}:${key}`)
  }

  async function saveSession(
    record: Omit<PracticeSessionRecord, 'id' | 'accountId' | 'finishedOnce'>,
  ) {
    const { id: accountId } = await accountStore.ensureAccount()
    const key = formatProgressKey(record)
    await save({
      ...record,
      id: `${accountId}:${key}`,
      accountId,
      finishedOnce: record.completed || finishedKeys.value.has(key),
    })
  }

  return { sessions, finishedKeys, isReady, findSession, saveSession }
})
