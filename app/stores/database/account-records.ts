import { computed, ref, shallowRef, watch } from 'vue'

import { useAccountStore } from '~/stores/profile/account'

interface AccountRecord {
  id: string
  updatedAtMs: number
}

export interface AccountRecordsOptions<TRecord extends AccountRecord> {
  /** Read every record of an account. */
  list: (accountId: string) => Promise<TRecord[]>
  /** Write one record. */
  save: (record: TRecord) => Promise<void>
}

/** Keep the active account's records in memory, newest first. */
export function useAccountRecords<TRecord extends AccountRecord>(
  options: AccountRecordsOptions<TRecord>,
) {
  const accountStore = useAccountStore()
  const records = shallowRef<TRecord[]>([])
  const loadedAccountId = ref<string | null>(null)

  /** True once the data on this device has been read. */
  const isReady = computed(
    () => accountStore.isHydrated && loadedAccountId.value === accountStore.accountId,
  )

  function setRecords(items: TRecord[]) {
    records.value = items.toSorted((a, b) => b.updatedAtMs - a.updatedAtMs)
  }

  async function load() {
    const accountId = accountStore.accountId
    setRecords(accountId ? await options.list(accountId) : [])
    loadedAccountId.value = accountId
  }

  async function save(record: TRecord) {
    await options.save(record)
    setRecords([...records.value.filter((item) => item.id !== record.id), record])
  }

  watch([() => accountStore.accountId, () => accountStore.revision], load, {
    immediate: true,
  })

  return { records, isReady, save }
}
