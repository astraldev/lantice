import { millisecondsInSecond, secondsInMinute } from 'date-fns/constants'
import { defineStore } from 'pinia'
import { computed, shallowRef } from 'vue'

import { createTimer } from '#nanime/utils'

/** The clock of the open story, and whether the person paused it. */
export const useTimerStore = defineStore('timer', () => {
  const activeDurationMs = shallowRef(0)
  /** False for a text without a clock, which cannot be paused. */
  const isInUse = shallowRef(false)
  const isPaused = shallowRef(false)

  /** The time as `m:ss`. */
  const formattedDuration = computed(() => {
    const seconds = Math.floor(activeDurationMs.value / millisecondsInSecond)
    const rest = String(seconds % secondsInMinute).padStart(2, '0')
    return `${Math.floor(seconds / secondsInMinute)}:${rest}`
  })

  /** Its time stands still while it is paused. */
  const clock = createTimer({
    autoplay: false,
    onUpdate(timer) {
      activeDurationMs.value = timer.currentTime
    },
  })

  function open(savedDurationMs = 0) {
    clock.pause().seek(savedDurationMs, true)
    activeDurationMs.value = savedDurationMs
    isInUse.value = true
  }

  function close() {
    isInUse.value = false
    isPaused.value = false
  }

  function start() {
    clock.resume()
  }

  function stop() {
    clock.pause()
  }

  /** Pause the story, which opens the pause dialog. */
  function pause() {
    isPaused.value = isInUse.value
  }

  return {
    activeDurationMs,
    formattedDuration,
    isInUse,
    isPaused,
    open,
    close,
    start,
    stop,
    pause,
  }
})
