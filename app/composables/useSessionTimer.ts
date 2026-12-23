import { useDocumentVisibility, useIntervalFn } from '@vueuse/core'
import { reactive, ref, shallowRef, toValue, watch } from 'vue'
import type { MaybeRefOrGetter } from 'vue'

export interface SessionTimerOptions {
  /** Stops the clock for good. */
  isCompleted: MaybeRefOrGetter<boolean>
  /** Holds the clock without pausing the story. */
  isHeld: MaybeRefOrGetter<boolean>
}

const TICK_MS = 250

/** Measure practice time, pausing when the tab is hidden. */
export function useSessionTimer(options: SessionTimerOptions) {
  const activeDurationMs = ref(0)
  const hasStarted = shallowRef(false)
  const isPaused = shallowRef(false)
  const visibility = useDocumentVisibility()

  useIntervalFn(() => {
    if (!hasStarted.value || isPaused.value) {
      return
    }
    if (toValue(options.isCompleted) || toValue(options.isHeld)) {
      return
    }
    activeDurationMs.value += TICK_MS
  }, TICK_MS)

  function start() {
    hasStarted.value = true
  }

  function pause() {
    if (!toValue(options.isCompleted)) {
      isPaused.value = true
    }
  }

  /** Go back to a saved time, waiting for the next keystroke. */
  function restore(durationMs = 0) {
    activeDurationMs.value = durationMs
    hasStarted.value = false
    isPaused.value = false
  }

  watch(visibility, (state) => {
    if (state === 'hidden' && hasStarted.value) {
      pause()
    }
  })

  return reactive({ activeDurationMs, isPaused, start, pause, restore })
}
