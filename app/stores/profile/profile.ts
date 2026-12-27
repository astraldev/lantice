import { defineStore } from 'pinia'

import { useAccountStore } from '~/stores/profile/account'
import { useSavedChangesStore } from '~/stores/profile/saved-changes'
import { useSettingsStore } from '~/stores/profile/settings'
import { useUnsavedProgressStore } from '~/stores/profile/unsaved-progress'
import { useWaitingWordsStore } from '~/stores/profile/waiting-words'
import { practiceDb } from '~/utils/storage/practice-db'
import { parseSnapshot } from '~/utils/storage/profile/profile-schema'
import type { ProfileSnapshot } from '~/utils/storage/profile/profile-schema'

/** Copies, resets and deletes the whole profile: the account with its progress and words. */
export const useProfileStore = defineStore('profile', () => {
  const accountStore = useAccountStore()
  const settings = useSettingsStore()
  const savedChanges = useSavedChangesStore()
  const waitingWords = useWaitingWordsStore()
  const unsavedProgress = useUnsavedProgressStore()

  /** Otherwise they would be saved again after the profile is gone. */
  function discardUnsaved() {
    waitingWords.items = []
    unsavedProgress.drafts = {}
  }

  /**
   * Write the profile as JSON. `syncSecret` is only for a paired device, never for a backup
   * file.
   */
  async function exportProfile(extra: Pick<ProfileSnapshot, 'syncSecret'> = {}) {
    const { id } = await accountStore.ensureAccount()
    const profile = await practiceDb.readProfile(id)
    const course = settings.hasCourse ? settings.course : undefined
    return JSON.stringify({ ...profile, ...extra, course })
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
      settings.chooseCourse(incoming.course)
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
    discardUnsaved()
    await practiceDb.resetProgress(id)
    await accountStore.reload()
    savedChanges.markEdited()
    savedChanges.markReplaced()
  }

  async function deleteProfile() {
    discardUnsaved()
    await accountStore.hydrate()
    if (accountStore.accountId) {
      await practiceDb.deleteProfile(accountStore.accountId)
      await accountStore.reload()
    }
  }

  return { exportProfile, importProfile, resetProgress, deleteProfile }
})
