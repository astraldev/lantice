import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ref } from 'vue'

import { useSessionTimer } from '~/composables/useSessionTimer'

describe('useSessionTimer', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('counts from the first keystroke until the story is finished', () => {
    const isCompleted = ref(false)
    const timer = useSessionTimer({ isCompleted, isHeld: false, pausesWhenHidden: true })

    vi.advanceTimersByTime(5000)
    timer.start()
    vi.advanceTimersByTime(1730)
    isCompleted.value = true
    vi.advanceTimersByTime(5000)

    expect(timer.activeDurationMs).toBe(1730)
  })

  it('leaves out the time spent paused or looking up a word', () => {
    const isHeld = ref(false)
    const timer = useSessionTimer({ isCompleted: false, isHeld, pausesWhenHidden: true })

    timer.start()
    vi.advanceTimersByTime(1200)
    timer.pause()
    vi.advanceTimersByTime(9000)
    timer.isPaused = false
    vi.advanceTimersByTime(300)
    isHeld.value = true
    vi.advanceTimersByTime(9000)

    expect(timer.activeDurationMs).toBe(1500)
  })

  it('goes on from a saved time', () => {
    const timer = useSessionTimer({
      isCompleted: false,
      isHeld: false,
      pausesWhenHidden: true,
    })

    timer.start()
    vi.advanceTimersByTime(700)
    timer.restore(60_000)
    vi.advanceTimersByTime(9000)
    timer.start()
    vi.advanceTimersByTime(500)
    timer.pause()

    expect(timer.activeDurationMs).toBe(60_500)
  })
})
