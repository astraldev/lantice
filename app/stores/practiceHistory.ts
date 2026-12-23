import { defineStore } from 'pinia'
import { computed, ref, shallowRef, watch } from 'vue'
import type { PracticeSessionRecord } from '~~/shared/types/account'

import { useAccountStore } from '~/stores/account'
import { localDb } from '~/utils/localDbManager'

/** Store for persisted story session progress belonging to the active account. */
export const usePracticeHistoryStore = defineStore('practiceHistory', () => {
  const accountStore = useAccountStore()
  const sessions = ref<PracticeSessionRecord[]>([])
  const loadedAccountId = shallowRef<string | null>(null)

  /** True once the data on this device has been read. */
  const isReady = computed(
    () => accountStore.isHydrated && loadedAccountId.value === accountStore.accountId,
  )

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
    loadedAccountId.value = accountId
  }

  /** Read saved progress for one story, waiting for the account to load first. */
  async function findSession(storyId: string): Promise<PracticeSessionRecord | undefined> {
    await accountStore.hydrate()
    if (!accountStore.accountId) return undefined
    return localDb.get('sessions', `${accountStore.accountId}:${storyId}`)
  }

  async function saveSession(
    record: Omit<PracticeSessionRecord, 'id' | 'accountId' | 'finishedOnce'>,
  ) {
    const { id } = await accountStore.ensureAccount({
      targetLanguage: record.language,
      cefrLevel: record.level,
    })

    const recordId = `${id}:${record.storyId}`
    const previous = sessions.value.find((item) => item.id === recordId)
    const entry: PracticeSessionRecord = {
      ...record,
      id: recordId,
      accountId: id,
      finishedOnce: record.completed || previous?.completed || previous?.finishedOnce || false,
    }
    await localDb.put('sessions', entry)
    sessions.value = [...sessions.value.filter((item) => item.id !== entry.id), entry]
  }

  watch(
    () => accountStore.accountId,
    (id) => {
      if (!id) {
        sessions.value = []
        loadedAccountId.value = null
        return
      }
      void load(id)
    },
    { immediate: true },
  )

  return {
    sessions,
    isReady,
    latestSession,
    load,
    findSession,
    saveSession,
  }
})
