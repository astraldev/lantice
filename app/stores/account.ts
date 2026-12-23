import { defineStore } from 'pinia'
import { computed, ref, shallowRef } from 'vue'
import type { AccountPreferences, LocalAccount } from '~~/shared/types/account'
import type { CefrLevel } from '~~/shared/types/corpus'

import { localDb } from '~/utils/localDbManager'

export interface SaveAccountOptions {
  /** Optional profile name; defaults to `Learner`. */
  displayName?: string
  /** Target language code. */
  targetLanguage: string
  /** Selected CEFR level. */
  cefrLevel: CefrLevel
}

/** Language and level shown before one is chosen. */
export const DEFAULT_COURSE: SaveAccountOptions = { targetLanguage: 'fr', cefrLevel: 'A1' }

const DEFAULT_PREFERENCES: AccountPreferences = {
  strictAccents: false,
  showWordSlots: true,
}

/** Store for the active on-device account profile and practice preferences. */
export const useAccountStore = defineStore('account', () => {
  const account = ref<LocalAccount | null>(null)
  const isHydrated = shallowRef(false)

  const accountId = computed(() => account.value?.id ?? null)
  const strictAccents = computed(
    () => account.value?.preferences.strictAccents ?? DEFAULT_PREFERENCES.strictAccents,
  )
  const showWordSlots = computed(
    () => account.value?.preferences.showWordSlots ?? DEFAULT_PREFERENCES.showWordSlots,
  )

  async function persist(record: LocalAccount) {
    await localDb.put('accounts', record)
    account.value = record
    return record
  }

  let hydration: Promise<void> | null = null

  async function readStoredAccount() {
    try {
      const accounts = await localDb.getAll('accounts')
      account.value = accounts[0] ?? null
    } finally {
      isHydrated.value = true
    }
  }

  /** Load the stored account once. Every caller awaits the same read. */
  function hydrate(): Promise<void> {
    if (!import.meta.client) return Promise.resolve()
    hydration ??= readStoredAccount()
    return hydration
  }

  /** Read the stored account again after it was changed outside this store. */
  function reload(): Promise<void> {
    hydration = readStoredAccount()
    return hydration
  }

  async function saveAccount(options: SaveAccountOptions) {
    const now = Date.now()
    const existing = account.value
      ? await localDb.get('accounts', account.value.id)
      : undefined
    return persist({
      id: existing?.id ?? crypto.randomUUID(),
      displayName: options.displayName?.trim() || existing?.displayName || 'Learner',
      targetLanguage: options.targetLanguage,
      cefrLevel: options.cefrLevel,
      preferences: existing?.preferences ?? { ...DEFAULT_PREFERENCES },
      createdAtMs: existing?.createdAtMs ?? now,
      updatedAtMs: now,
    })
  }

  let creation: Promise<LocalAccount> | null = null

  /** Return the stored account, creating it on first use. Parallel callers share one account. */
  async function ensureAccount(options = DEFAULT_COURSE): Promise<LocalAccount> {
    await hydrate()
    if (account.value) return account.value
    creation ??= saveAccount(options).finally(() => {
      creation = null
    })
    return creation
  }

  async function updateDisplayName(name: string) {
    const trimmed = name.trim()
    if (!trimmed) return
    const current = await ensureAccount()
    await persist({ ...current, displayName: trimmed, updatedAtMs: Date.now() })
  }

  async function updatePreferences(patch: Partial<AccountPreferences>) {
    if (!account.value || !import.meta.client) return
    await persist({
      ...account.value,
      preferences: { ...account.value.preferences, ...patch },
      updatedAtMs: Date.now(),
    })
  }

  async function deleteAccount() {
    const active = account.value
    if (!active || !import.meta.client) return
    await localDb.deleteAccountWithData(active.id)
    account.value = null
  }

  if (import.meta.client) {
    void hydrate()
  }

  return {
    account,
    isHydrated,
    accountId,
    strictAccents,
    showWordSlots,
    hydrate,
    reload,
    saveAccount,
    ensureAccount,
    updateDisplayName,
    updatePreferences,
    deleteAccount,
  }
})
