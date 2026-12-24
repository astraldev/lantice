import { defaultWindow, useEventListener } from '@vueuse/core'
import { shallowRef } from 'vue'

/** Height of a phone keyboard that covers the page instead of shortening it, as on an iPhone. */
export function useKeyboardInset() {
  const inset = shallowRef(0)

  function measure() {
    const viewport = defaultWindow?.visualViewport
    // A zoomed page shrinks the visible area too, and that is not a keyboard.
    if (!defaultWindow || !viewport || viewport.scale !== 1) {
      inset.value = 0
      return
    }
    const covered = defaultWindow.innerHeight - viewport.height - viewport.offsetTop
    inset.value = Math.max(0, Math.round(covered))
  }

  useEventListener(() => defaultWindow?.visualViewport, ['resize', 'scroll'], measure)

  return inset
}
