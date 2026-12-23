import { usePreferredReducedMotion, useResizeObserver } from '@vueuse/core'
import type { ShallowRef } from 'vue'

import { animate } from '#nanime/utils'

const DURATION_MS = 280

/** Grow or shrink the parent of `content` smoothly whenever the content changes height. */
export function useAnimatedHeight(content: Readonly<ShallowRef<HTMLElement | null>>) {
  const motion = usePreferredReducedMotion()

  function fitParent() {
    const frame = content.value?.parentElement
    if (!content.value || !frame) {
      return
    }
    const borders = frame.offsetHeight - frame.clientHeight
    const height = content.value.offsetHeight + borders
    const isFirstFit = frame.style.height === ''
    if (isFirstFit || motion.value === 'reduce') {
      frame.style.height = `${height}px`
      return
    }

    // Hides the scrollbar that would flash while the content is taller than the frame.
    frame.style.overflow = 'hidden'
    animate(frame, {
      height,
      duration: DURATION_MS,
      ease: 'out(3)',
      onComplete() {
        frame.style.overflow = ''
      },
    })
  }

  useResizeObserver(content, fitParent)
}
