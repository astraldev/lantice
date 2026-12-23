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

const DEFAULT_PREFERENCES: AccountPreferences = {
  strictAccents: false,
  showWordSlots: true,
}

/** Store for the active on-device account profile and practice preferences. */
export const useAccountStore = defineStore('account', () => {
  const account = ref<LocalAccount | null>(null)
  const isHydrated = shallowRef(false)

  const accountId = computed(() => account.value?.id ?? null)
  const hasAccount = computed(() => account.value !== null)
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

  async function hydrate() {
    if (!import.meta.client || isHydrated.value) return
    isHydrated.value = true
    const accounts = await localDb.getAll('accounts')
    account.value = accounts[0] ?? null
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

  async function updateDisplayName(name: string) {
    const trimmed = name.trim()
    if (!account.value || !trimmed || !import.meta.client) return
    await persist({ ...account.value, displayName: trimmed, updatedAtMs: Date.now() })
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
    hasAccount,
    strictAccents,
    showWordSlots,
    hydrate,
    saveAccount,
    updateDisplayName,
    updatePreferences,
    deleteAccount,
  }
})
