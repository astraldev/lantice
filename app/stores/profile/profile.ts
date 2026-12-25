import { defineStore } from 'pinia'

import { useAccountStore } from '~/stores/profile/account'
import { useSavedChangesStore } from '~/stores/profile/saved-changes'
import { useSettingsStore } from '~/stores/profile/settings'
import { practiceDb } from '~/utils/storage/practice-db'
import { parseSnapshot } from '~/utils/storage/profile/profile-schema'
import type { ProfileSnapshot } from '~/utils/storage/profile/profile-schema'

/** Copies, resets and deletes the whole profile: the account with its progress and words. */
export const useProfileStore = defineStore('profile', () => {
  const accountStore = useAccountStore()
  const settings = useSettingsStore()
  const savedChanges = useSavedChangesStore()

  /**
   * Write the profile as JSON. `syncSecret` is only for a paired device, never for a backup
   * file.
   */
  async function exportProfile(extra: Pick<ProfileSnapshot, 'syncSecret'> = {}) {
    const profile = await practiceDb.readProfile(await accountStore.ensureAccount())
    return JSON.stringify({ ...profile, ...extra, course: settings.course })
  }

  /**
   * Merge JSON from `exportProfile` into the profile on this device. Throws when it is
   * anything else.
   */
  async function importProfile(json: string) {
    const incoming = parseSnapshot(json)
    await accountStore.hydrate()
    const isFirstProfile = !accountStore.account

    await practiceDb.mergeProfile(incoming)
    if (isFirstProfile && incoming.course) {
      settings.course = { ...settings.course, ...incoming.course }
    }
    await accountStore.reload()
    savedChanges.markReplaced()
    return incoming
  }

  /**
   * Delete progress and words. The saved time makes paired devices delete theirs when they
   * sync.
   */
  async function resetProgress() {
    const { id } = await accountStore.ensureAccount()
    await practiceDb.deleteRecords(id)
    await accountStore.updateAccount(() => ({ progressResetAtMs: Date.now() }))
    savedChanges.markReplaced()
  }

  async function deleteProfile() {
    await accountStore.hydrate()
    if (accountStore.accountId) {
      await practiceDb.deleteProfile(accountStore.accountId)
      await accountStore.reload()
    }
  }

  return { exportProfile, importProfile, resetProgress, deleteProfile }
})
