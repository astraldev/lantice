import { useDocumentVisibility } from '@vueuse/core'
import { computed, shallowRef, watch } from 'vue'

import type { PracticeExtension } from '~/practice/extensions/practice-extension'
import { useTimerStore } from '~/practice/stores/session/timer'
import { useTypingStore } from '~/practice/stores/typing'
import { useSettingsStore } from '~/stores/profile/settings'

/**
 * Run the clock while the person types. Pauses, open dialogs and a hidden tab do not count.
 */
export function createTimerExtension(): PracticeExtension {
  const settings = useSettingsStore()
  const timer = useTimerStore()
  const typing = useTypingStore('session')
  const visibility = useDocumentVisibility()

  const hasStarted = shallowRef(false)
  const isUnderWay = computed(
    () => timer.isInUse && hasStarted.value && !typing.core.isCompleted && !typing.isHeld,
  )
  const isRunning = computed(() => isUnderWay.value && visibility.value === 'visible')

  function onClose() {
    timer.close()
    hasStarted.value = false
  }

  // `sync` adds the last seconds before another watcher saves the time.
  watch(isRunning, (runs) => (runs ? timer.start() : timer.stop()), { flush: 'sync' })

  watch(visibility, (state) => {
    // The pause dialog opens only over the words, never over another dialog.
    if (state === 'hidden' && isUnderWay.value && settings.showTimer) {
      timer.pause()
    }
  })

  return {
    onOpen(saved) {
      onClose()
      timer.open(saved?.activeDurationMs)
    },
    onClose,
    onInput() {
      hasStarted.value = true
    },
    isHolding: () => timer.isPaused,
    save: () => ({ activeDurationMs: timer.activeDurationMs }),
  }
}
