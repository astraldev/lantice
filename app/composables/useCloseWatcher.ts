import { tryOnScopeDispose } from '@vueuse/core'
import { watch } from 'vue'
import type { Ref } from 'vue'

/** Close something that is open with the back button or gesture on Android, instead of leaving the page. */
export function useCloseWatcher(isOpen: Ref<boolean>) {
  let watcher: CloseWatcher | undefined

  function stop() {
    watcher?.destroy()
    watcher = undefined
  }

  function start() {
    if (!globalThis.CloseWatcher) {
      return
    }
    watcher = new globalThis.CloseWatcher()
    watcher.addEventListener('close', () => {
      watcher = undefined
      isOpen.value = false
    })
  }

  watch(
    isOpen,
    (open) => {
      stop()
      if (open) {
        start()
      }
    },
    { immediate: true },
  )

  tryOnScopeDispose(stop)
}
