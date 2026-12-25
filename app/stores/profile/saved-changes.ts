import { defineStore } from 'pinia'
import { shallowRef } from 'vue'

/** Counters to watch for changes to the saved data. */
export const useSavedChangesStore = defineStore('saved-changes', () => {
  /** Goes up with each change on this device, so it is sent to paired devices. */
  const editCount = shallowRef(0)
  /** Goes up when a sync or reset replaced the records, so the stores load them again. */
  const replaceCount = shallowRef(0)

  function markEdited() {
    editCount.value += 1
  }

  function markReplaced() {
    replaceCount.value += 1
  }

  return { editCount, replaceCount, markEdited, markReplaced }
})
