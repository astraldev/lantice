import { defineStore } from 'pinia'
import { computed, ref, shallowRef } from 'vue'

import { practiceDb, RECORD_STORES } from '~/stores/database/practice-db'
import { useCourseStore } from '~/stores/practice/course'
import { mergeSnapshots, parseSnapshot } from '~/utils/storage/snapshot'
import type {
  AccountPreferences,
  LocalAccount,
  ProfileSnapshot,
} from '~/utils/storage/snapshot'

/** Parts of the account that screens may change. */
type AccountPatch = Partial<
  Pick<LocalAccount, 'displayName' | 'place' | 'ageRange' | 'preferences'>
>

const DEFAULT_NAME = 'Learner'

const DEFAULT_PREFERENCES: AccountPreferences = { strictAccents: false, showWordSlots: true }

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
  const courseStore = useCourseStore()
  const account = ref<LocalAccount | null>(null)
  const isHydrated = shallowRef(false)
  /** Goes up when saved records were replaced from outside the stores that hold them. */
  const revision = ref(0)

  const accountId = computed(() => account.value?.id ?? null)
  const preferences = computed(() => account.value?.preferences ?? DEFAULT_PREFERENCES)

  let hydration: Promise<void> | undefined
  let creation: Promise<LocalAccount> | undefined

  async function readStoredAccount() {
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

  async function persist(record: LocalAccount): Promise<LocalAccount> {
    const plain = toPlainAccount(record)
    await practiceDb.save('accounts', plain)
    account.value = plain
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

  /** Write everything saved on this device as text for another one. */
  async function exportProfile(): Promise<string> {
    const profile = await readProfile(await ensureAccount())
    return JSON.stringify({ ...profile, course: courseStore.course })
  }

  /** Combine text from `exportProfile` with what this device has. Rejects unknown text. */
  async function importProfile(json: string) {
    const incoming = parseSnapshot(json)
    await hydrate()
    const own = account.value ? await readProfile(account.value) : null
    const merged = mergeSnapshots(own, incoming)

    await practiceDb.transact(['accounts', ...RECORD_STORES], (transaction) => {
      const sessionStore = transaction.objectStore('sessions')
      const wordStore = transaction.objectStore('skippedWords')
      return Promise.all([
        transaction.objectStore('accounts').put(toPlainAccount(merged.account)),
        ...merged.sessions.map((item) => sessionStore.put(item)),
        ...merged.skippedWords.map((item) => wordStore.put(item)),
      ])
    })
    if (!own && incoming.course) {
      courseStore.course = incoming.course
    }
    await readStoredAccount()
    revision.value += 1
  }

  void hydrate()

  return {
    account,
    accountId,
    isHydrated,
    revision,
    preferences,
    hydrate,
    ensureAccount,
    updateAccount,
    updatePreferences,
    deleteAccount,
    exportProfile,
    importProfile,
  }
})
