import { useResizeObserver } from '@vueuse/core'
import type { ShallowRef } from 'vue'

import { animate } from '#nanime/utils'
import { useSettingsStore } from '~/stores/profile/settings'

/** Animate the height of the parent of `content` when the content changes height. */
export function useAnimatedHeight(content: Readonly<ShallowRef<HTMLElement | null>>) {
  const settings = useSettingsStore()

  function fitParent() {
    const frame = content.value?.parentElement
    if (!content.value || !frame) {
      return
    }
    const borders = frame.offsetHeight - frame.clientHeight
    const height = content.value.offsetHeight + borders
    const isFirstFit = frame.style.height === ''
    if (isFirstFit || settings.isMotionReduced) {
      frame.style.height = `${height}px`
      return
    }

    // The content is taller than its parent during the animation, which would show a
    // scrollbar.
    frame.style.overflow = 'hidden'
    animate(frame, {
      height,
      duration: 280,
      ease: 'out(3)',
      onComplete() {
        frame.style.overflow = ''
      },
    })
  }

  useResizeObserver(content, fitParent)
}
