import { useAccountStore } from '~/stores/account'
import { usePracticeHistoryStore } from '~/stores/practiceHistory'
import { useSkippedWordsStore } from '~/stores/skippedWords'
import { localDb } from '~/utils/localDbManager'
import { mergeSnapshots } from '~/utils/snapshot'
import type { ProfileSnapshot } from '~/utils/snapshot'

/** Read the profile on this device as one object, and merge another one into it. */
export function useProfileSnapshot() {
  const accountStore = useAccountStore()
  const historyStore = usePracticeHistoryStore()
  const wordsStore = useSkippedWordsStore()

  async function readSnapshot(): Promise<ProfileSnapshot | null> {
    const account = await accountStore.ensureAccount()
    return localDb.readProfile(account.id)
  }

  async function mergeIntoDevice(incoming: ProfileSnapshot): Promise<void> {
    await accountStore.hydrate()
    const current = accountStore.accountId
      ? await localDb.readProfile(accountStore.accountId)
      : null
    const merged = mergeSnapshots(current, incoming)
    await localDb.writeProfile(merged)
    await accountStore.reload()
    await Promise.all([
      historyStore.load(merged.account.id),
      wordsStore.load(merged.account.id),
    ])
  }

  return { readSnapshot, mergeIntoDevice }
}
