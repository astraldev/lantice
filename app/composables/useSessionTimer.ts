import { useDocumentVisibility, useIntervalFn } from '@vueuse/core'
import { ref, shallowRef, toValue, watch } from 'vue'
import type { MaybeRefOrGetter } from 'vue'

export interface SessionTimerOptions {
  /** Stops timing and suppresses pause triggers once true. */
  isCompleted: MaybeRefOrGetter<boolean>
  /** Sampling interval in milliseconds. @default 250 */
  tickMs?: number
}

const DEFAULT_TICK_MS = 250

/** Track active practice time with pause control and automatic tab-hide pausing. */
export function useSessionTimer(options: SessionTimerOptions) {
  const tickMs = options.tickMs ?? DEFAULT_TICK_MS
  const activeDurationMs = ref(0)
  const hasStarted = shallowRef(false)
  const isPaused = shallowRef(false)
  const visibility = useDocumentVisibility()

  const interval = useIntervalFn(
    () => {
      if (!hasStarted.value || isPaused.value || toValue(options.isCompleted)) return
      activeDurationMs.value += tickMs
    },
    tickMs,
    { immediate: true },
  )

  function start() {
    if (!hasStarted.value) hasStarted.value = true
  }

  function pause() {
    if (toValue(options.isCompleted)) return
    isPaused.value = true
  }

  function reset() {
    activeDurationMs.value = 0
    hasStarted.value = false
    isPaused.value = false
    interval.resume()
  }

  watch(visibility, (state) => {
    if (state === 'hidden' && hasStarted.value && !toValue(options.isCompleted)) {
      isPaused.value = true
    }
  })

  watch(
    () => toValue(options.isCompleted),
    (done) => {
      if (done) interval.pause()
    },
  )

  return {
    activeDurationMs,
    hasStarted,
    isPaused,
    start,
    pause,
    reset,
  }
}
