import { defineStore } from 'pinia'
import { computed, shallowRef } from 'vue'

/** The dialog that is open. `UiDialog` reports to it, so a new dialog needs nothing more. */
export const useDialogsStore = defineStore('dialogs', () => {
  const openId = shallowRef<string | null>(null)
  const isAnyOpen = computed(() => openId.value !== null)

  /** Ask to open a dialog. Returns `false` while another one is open. */
  function request(id: string): boolean {
    openId.value ??= id
    return openId.value === id
  }

  function release(id: string) {
    if (openId.value === id) {
      openId.value = null
    }
  }

  return { isAnyOpen, request, release }
})
