import { defineStore } from 'pinia'
import { computed, ref, shallowRef } from 'vue'

import { practiceDb, RECORD_STORES } from '~/stores/database/practice-db'
import { useCourseStore } from '~/stores/practice/course'
import {
  DEFAULT_NAME,
  hasDetails,
  mergeSnapshots,
  parseSnapshot,
} from '~/utils/storage/snapshot'
import type {
  AccountPreferences,
  LocalAccount,
  ProfileSnapshot,
} from '~/utils/storage/snapshot'

/** Parts of the account that screens may change. */
type AccountPatch = Partial<
  Pick<LocalAccount, 'displayName' | 'place' | 'ageRange' | 'preferences'>
>

const DEFAULT_PREFERENCES: AccountPreferences = {
  strictAccents: false,
  showWordSlots: true,
  showTimer: true,
}

/** Copy a reactive account into a plain object, the only kind IndexedDB accepts. */
function toPlainAccount(record: LocalAccount): LocalAccount {
  return { ...record, preferences: { ...record.preferences } }
}

async function readProfile(owner: LocalAccount): Promise<ProfileSnapshot> {
  const [sessions, skippedWords] = await Promise.all([
    practiceDb.listByIndex('sessions', { index: 'by-account', value: owner.id }),
    practiceDb.listByIndex('skippedWords', { index: 'by-account', value: owner.id }),
  ])
  return { account: owner, sessions, skippedWords }
}

/** Profile and preferences saved in this browser. */
export const useAccountStore = defineStore('account', () => {
  const nuxtApp = useNuxtApp()
  const courseStore = useCourseStore()
  const account = ref<LocalAccount | null>(null)
  const isHydrated = shallowRef(false)
  /** Goes up when saved records were replaced from outside the stores that hold them. */
  const revision = ref(0)
  /** Goes up with every change made on this device. */
  const editCount = ref(0)

  const accountId = computed(() => account.value?.id ?? null)

  // Saved before a preference existed, an account has no value for it.
  const preferences = computed(() => ({
    ...DEFAULT_PREFERENCES,
    ...account.value?.preferences,
  }))
  /** True once someone has given a name, place or age range. */
  const hasSavedDetails = computed(() => (account.value ? hasDetails(account.value) : false))

  /**
   * Saved data waits for this, so it never changes a page that Vue is still hydrating.
   * `onNuxtReady` also waits for an idle browser, which the loading screen can keep busy.
   */
  const pageReady = new Promise<void>((resolve) => {
    if (nuxtApp.isHydrating) {
      nuxtApp.hooks.hookOnce('app:suspense:resolve', () => resolve())
    } else {
      resolve()
    }
  })
  let hydration: Promise<void> | undefined
  let creation: Promise<LocalAccount> | undefined

  async function readStoredAccount() {
    await pageReady
    try {
      const accounts = await practiceDb.list('accounts')
      account.value = accounts[0] ?? null
    } finally {
      isHydrated.value = true
    }
  }

  /** Load the stored account once. Every caller awaits the same read. */
  async function hydrate() {
    if (!import.meta.client) {
      return
    }
    hydration ??= readStoredAccount()
    await hydration
  }

  function markEdited() {
    editCount.value += 1
  }

  async function persist(record: LocalAccount): Promise<LocalAccount> {
    const plain = toPlainAccount(record)
    await practiceDb.save('accounts', plain)
    account.value = plain
    markEdited()
    return plain
  }

  async function createAccount(): Promise<LocalAccount> {
    const now = Date.now()
    return persist({
      id: crypto.randomUUID(),
      displayName: DEFAULT_NAME,
      preferences: preferences.value,
      createdAtMs: now,
      updatedAtMs: now,
    })
  }

  /** Return the stored account, creating it on first use. Parallel callers share one account. */
  async function ensureAccount(): Promise<LocalAccount> {
    await hydrate()
    if (account.value) {
      return account.value
    }
    creation ??= createAccount().finally(() => {
      creation = undefined
    })
    return creation
  }

  async function updateAccount(patch: AccountPatch) {
    const current = await ensureAccount()
    await persist({ ...current, ...patch, updatedAtMs: Date.now() })
  }

  async function updatePreferences(patch: Partial<AccountPreferences>) {
    await updateAccount({ preferences: { ...preferences.value, ...patch } })
  }

  async function deleteAccount() {
    await hydrate()
    const id = accountId.value
    if (!id) {
      return
    }
    await practiceDb.transact(['accounts', ...RECORD_STORES], async (transaction) => {
      await transaction.objectStore('accounts').delete(id)
      for (const name of RECORD_STORES) {
        const store = transaction.objectStore(name)
        const keys = await store.index('by-account').getAllKeys(id)
        await Promise.all(keys.map((key) => store.delete(key)))
      }
    })
    account.value = null
  }

  /** Remove the progress and skipped words here and on paired devices, and keep the rest. */
  async function resetProgress() {
    const current = await ensureAccount()
    await practiceDb.transact(RECORD_STORES, async (transaction) => {
      for (const name of RECORD_STORES) {
        const store = transaction.objectStore(name)
        const keys = await store.index('by-account').getAllKeys(current.id)
        await Promise.all(keys.map((key) => store.delete(key)))
      }
    })
    const now = Date.now()
    await persist({ ...current, progressResetAtMs: now, updatedAtMs: now })
    revision.value += 1
  }

  /** Write everything saved on this device as text, with extra fields for a paired device. */
  async function exportProfile(extra: Pick<ProfileSnapshot, 'syncSecret'> = {}) {
    const profile = await readProfile(await ensureAccount())
    return JSON.stringify({ ...profile, ...extra, course: courseStore.course })
  }

  /** Combine text from `exportProfile` with what this device has. Rejects unknown text. */
  async function importProfile(json: string) {
    const incoming = parseSnapshot(json)
    await hydrate()
    const isFirstProfile = !account.value

    // Reads and writes in one transaction, so a word typed meanwhile is never overwritten.
    await practiceDb.transact(['accounts', ...RECORD_STORES], async (transaction) => {
      const accountStore = transaction.objectStore('accounts')
      const sessionStore = transaction.objectStore('sessions')
      const wordStore = transaction.objectStore('skippedWords')
      const [owner] = await accountStore.getAll()
      const own = owner
        ? {
            account: owner,
            sessions: await sessionStore.index('by-account').getAll(owner.id),
            skippedWords: await wordStore.index('by-account').getAll(owner.id),
          }
        : null
      const merged = mergeSnapshots(own, incoming)
      const keptIds = new Set(
        [...merged.sessions, ...merged.skippedWords].map((item) => item.id),
      )
      await Promise.all([
        accountStore.put(merged.account),
        ...merged.sessions.map((item) => sessionStore.put(item)),
        ...merged.skippedWords.map((item) => wordStore.put(item)),
        ...(own?.sessions ?? [])
          .filter((item) => !keptIds.has(item.id))
          .map((item) => sessionStore.delete(item.id)),
        ...(own?.skippedWords ?? [])
          .filter((item) => !keptIds.has(item.id))
          .map((item) => wordStore.delete(item.id)),
      ])
    })
    if (isFirstProfile && incoming.course) {
      courseStore.course = { ...courseStore.course, ...incoming.course }
    }
    await readStoredAccount()
    revision.value += 1
    return incoming
  }

  void hydrate()

  return {
    account,
    accountId,
    isHydrated,
    hasSavedDetails,
    revision,
    editCount,
    markEdited,
    preferences,
    hydrate,
    ensureAccount,
    updateAccount,
    updatePreferences,
    deleteAccount,
    resetProgress,
    exportProfile,
    importProfile,
  }
})
