import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import type { PracticeSessionRecord } from '~~/shared/types/account'

import { useAccountStore } from '~/stores/account'
import { localDb } from '~/utils/localDbManager'

/** Store for persisted story session progress belonging to the active account. */
export const usePracticeHistoryStore = defineStore('practiceHistory', () => {
  const accountStore = useAccountStore()
  const sessions = ref<PracticeSessionRecord[]>([])

  const latestSession = computed<PracticeSessionRecord | null>(() => {
    const sorted = sessions.value.toSorted((a, b) => b.updatedAtMs - a.updatedAtMs)
    return sorted[0] ?? null
  })

  async function load(accountId: string) {
    if (!import.meta.client) return
    sessions.value = await localDb.getAllFromIndex({
      store: 'sessions',
      index: 'by-account',
      key: accountId,
    })
  }

  async function saveSession(record: Omit<PracticeSessionRecord, 'id' | 'accountId'>) {
    const id = accountStore.accountId
    if (!id || !import.meta.client) return

    const entry: PracticeSessionRecord = {
      ...record,
      id: `${id}:${record.storyId}`,
      accountId: id,
    }
    await localDb.put('sessions', entry)
    sessions.value = [...sessions.value.filter((item) => item.id !== entry.id), entry]
  }

  watch(
    () => accountStore.accountId,
    (id) => {
      if (!id) {
        sessions.value = []
        return
      }
      void load(id)
    },
    { immediate: true },
  )

  return {
    sessions,
    latestSession,
    saveSession,
  }
})
