import { useDocumentVisibility, useIntervalFn } from '@vueuse/core'
import { secondsToMilliseconds } from 'date-fns'
import { computed, reactive, ref, shallowRef, toValue, watch } from 'vue'
import type { MaybeRefOrGetter } from 'vue'

interface SessionTimerOptions {
  /** Stops the clock for good. */
  isCompleted: MaybeRefOrGetter<boolean>
  /** Holds the clock without pausing the story. */
  isHeld: MaybeRefOrGetter<boolean>
  /** Leaving the tab pauses the story. Otherwise it only holds the clock. */
  pausesWhenHidden: MaybeRefOrGetter<boolean>
}

/** Measure practice time, pausing when the tab is hidden. */
export function useSessionTimer(options: SessionTimerOptions) {
  const activeDurationMs = ref(0)
  const hasStarted = shallowRef(false)
  const isPaused = shallowRef(false)
  const visibility = useDocumentVisibility()
  /** The story is under way, whether or not the tab is on show. */
  const isUnderWay = computed(
    () =>
      hasStarted.value &&
      !isPaused.value &&
      !toValue(options.isCompleted) &&
      !toValue(options.isHeld),
  )
  const isRunning = computed(() => isUnderWay.value && visibility.value === 'visible')

  let countedUntilMs = 0

  /** Add the time since the last count. Browsers run timers late, so it is always measured. */
  function count() {
    const now = performance.now()
    activeDurationMs.value += now - countedUntilMs
    countedUntilMs = now
  }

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
    hasStarted.value = false
    isPaused.value = false
    activeDurationMs.value = durationMs
  }

  // The clock on screen shows seconds.
  const clock = useIntervalFn(count, secondsToMilliseconds(1), { immediate: false })

  // Runs at once, so the time is complete before anything reads it.
  watch(
    isRunning,
    (runs) => {
      if (runs) {
        countedUntilMs = performance.now()
        clock.resume()
      } else {
        clock.pause()
        count()
      }
    },
    { flush: 'sync' },
  )

  watch(visibility, (state) => {
    // An open dialog already stops the clock, and a second one would cover it.
    if (state === 'hidden' && isUnderWay.value && toValue(options.pausesWhenHidden)) {
      pause()
    }
  })

  return reactive({ activeDurationMs, isPaused, start, pause, restore })
}
