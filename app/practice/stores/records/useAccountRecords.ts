import { computed, ref, shallowRef, watch } from 'vue'

import { useAccountStore } from '~/stores/profile/account'
import { useSavedChangesStore } from '~/stores/profile/saved-changes'

interface AccountRecord {
  id: string
  updatedAtMs: number
}

/** Returns the record to save, or `undefined` to change nothing. */
type RecordChange<TRecord> = (previous: TRecord | undefined) => TRecord | undefined

interface AccountRecordsOptions<TRecord extends AccountRecord> {
  /** Read every record of an account. */
  list: (accountId: string) => Promise<TRecord[]>
  /** Change one record, starting from the version that is saved at that moment. */
  update: (id: string, change: RecordChange<TRecord>) => Promise<TRecord | undefined>
}

/**
 * Load the records of the account, newest first, and keep them up to date with each change.
 */
export function useAccountRecords<TRecord extends AccountRecord>(
  options: AccountRecordsOptions<TRecord>,
) {
  const accountStore = useAccountStore()
  const savedChanges = useSavedChangesStore()
  const records = shallowRef<TRecord[]>([])
  const loadedAccountId = ref<string | null>(null)

  /** True once the saved records have been read. */
  const isReady = computed(
    () => accountStore.isHydrated && loadedAccountId.value === accountStore.accountId,
  )

  function show(items: TRecord[]) {
    records.value = items.toSorted((a, b) => b.updatedAtMs - a.updatedAtMs)
  }

  async function load() {
    const accountId = accountStore.accountId
    const items = accountId ? await options.list(accountId) : []
    // The account changed during the read, and the watcher below already loads the new one.
    if (accountId !== accountStore.accountId) {
      return
    }
    show(items)
    loadedAccountId.value = accountId
  }

  async function update(id: string, change: RecordChange<TRecord>) {
    const changed = await options.update(id, change)
    if (changed) {
      show([changed, ...records.value.filter((item) => item.id !== id)])
      savedChanges.markEdited()
    }
  }

  watch([() => accountStore.accountId, () => savedChanges.replaceCount], load, {
    immediate: true,
  })

  return { records, isReady, update }
}
