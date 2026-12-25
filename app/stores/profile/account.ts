import { defineStore } from 'pinia'
import { computed, shallowRef } from 'vue'

import { useSavedChangesStore } from '~/stores/profile/saved-changes'
import { practiceDb } from '~/utils/storage/practice-db'
import { DEFAULT_NAME, hasDetails } from '~/utils/storage/profile/account-details'
import { DEFAULT_PREFERENCES } from '~/utils/storage/profile/profile-schema'
import type { LocalAccount } from '~/utils/storage/profile/profile-schema'

type AccountChange = (current: LocalAccount) => Partial<LocalAccount>

/**
 * The account saved in this browser, created when the first progress or preference is saved.
 */
export const useAccountStore = defineStore('account', () => {
  const nuxtApp = useNuxtApp()
  const savedChanges = useSavedChangesStore()

  const account = shallowRef<LocalAccount | null>(null)
  const isHydrated = shallowRef(false)
  const accountId = computed(() => account.value?.id ?? null)
  const hasSavedDetails = computed(() => account.value !== null && hasDetails(account.value))

  // Saved data must not change the page while Vue hydrates it, so reads wait for that.
  // `onNuxtReady` also waits for an idle browser, which the animated loading screen delays.
  const pageReady = new Promise<void>((resolve) => {
    if (nuxtApp.isHydrating) {
      nuxtApp.hooks.hookOnce('app:suspense:resolve', () => resolve())
    } else {
      resolve()
    }
  })
  let hydration: Promise<void> | undefined
  let creation: Promise<LocalAccount> | undefined

  /** Read the account again after another store changed it. */
  async function reload() {
    await pageReady
    try {
      const [saved] = await practiceDb.list('accounts')
      account.value = saved ?? null
    } finally {
      isHydrated.value = true
    }
  }

  /** Read the account on the first call. Later calls wait for the same read. */
  async function hydrate() {
    if (import.meta.client) {
      hydration ??= reload()
      await hydration
    }
  }

  async function saveNewAccount(change?: AccountChange): Promise<LocalAccount> {
    const now = Date.now()
    const blank = {
      id: crypto.randomUUID(),
      displayName: DEFAULT_NAME,
      preferences: DEFAULT_PREFERENCES,
      createdAtMs: now,
      updatedAtMs: now,
    }
    const created = { ...blank, ...change?.(blank) }
    await practiceDb.save('accounts', created)
    account.value = created
    savedChanges.markEdited()
    return created
  }

  /**
   * Create the account with its first change in one write, so no blank account shows in
   * between.
   */
  function createAccount(change?: AccountChange): Promise<LocalAccount> {
    creation ??= saveNewAccount(change).finally(() => {
      creation = undefined
    })
    return creation
  }

  /**
   * Return the account, and create it if there is none. Calls at the same time get the same
   * account.
   */
  async function ensureAccount(): Promise<LocalAccount> {
    await hydrate()
    return account.value ?? createAccount()
  }

  /**
   * Change the saved account. `change` gets the latest version, so two quick changes are both
   * kept.
   */
  async function updateAccount(change: AccountChange) {
    await hydrate()
    if (!account.value && !creation) {
      await createAccount(change)
      return
    }
    const { id } = await ensureAccount()
    const changed = await practiceDb.update(
      'accounts',
      id,
      (current) => current && { ...current, ...change(current), updatedAtMs: Date.now() },
    )
    if (changed) {
      account.value = changed
      savedChanges.markEdited()
    }
  }

  void hydrate()

  return {
    account,
    accountId,
    isHydrated,
    hasSavedDetails,
    hydrate,
    reload,
    ensureAccount,
    updateAccount,
  }
})
