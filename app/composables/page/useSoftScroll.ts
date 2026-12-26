import { useEventListener } from '@vueuse/core'
import { shallowRef } from 'vue'

import { animate, clamp } from '#nanime/utils'
import { useSettingsStore } from '~/stores/profile/settings'

/** Scroll the page softly to an element. It stops as soon as the person touches the page. */
export function useSoftScroll() {
  const settings = useSettingsStore()
  const hasInteracted = shallowRef(false)
  let animation: ReturnType<typeof animate> | undefined

  useEventListener(
    ['pointerdown', 'wheel', 'keydown'],
    () => {
      hasInteracted.value = true
      animation?.pause()
    },
    { passive: true },
  )

  /** Scroll until the whole element shows, in the middle of the screen when `isCentered`. */
  function showElement(element: Element, isCentered = false) {
    const page = document.documentElement
    const { top, bottom, height } = element.getBoundingClientRect()
    // The shortest way that leaves 16px between the element and the edge of the screen. An
    // element taller than the screen shows its top.
    const toTop = top - 16
    const shortest = clamp(0, Math.min(bottom + 16 - window.innerHeight, toTop), toTop)
    if (shortest === 0) {
      return
    }

    const distance = isCentered ? top - (window.innerHeight - height) / 2 : shortest
    animation = animate(page, {
      scrollTop: clamp(window.scrollY + distance, 0, page.scrollHeight - window.innerHeight),
      duration: settings.isMotionReduced ? 0 : 700,
      ease: 'inOut(2)',
    })
  }

  return { hasInteracted, showElement }
}
