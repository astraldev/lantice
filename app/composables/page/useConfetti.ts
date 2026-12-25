import { toValue } from 'vue'
import type { MaybeRefOrGetter } from 'vue'

import { useSettingsStore } from '~/stores/profile/settings'
import { readHexColor } from '~/utils/browser/css-color'

interface ConfettiOptions {
  /** Number of pieces. */
  particleCount: number
  /** Angle the pieces fan out over, in degrees. */
  spread: number
  /** Launch speed. */
  startVelocity: number
  /** Frames the pieces stay in the air. @default 160 */
  ticks?: number
}

/** Throw confetti in the theme's colors from the middle of an element. */
export function useConfetti(target: MaybeRefOrGetter<HTMLElement | null | undefined>) {
  const settings = useSettingsStore()

  async function celebrate(options: ConfettiOptions) {
    if (settings.isMotionReduced) {
      return
    }
    // The element can be removed while the package loads, so its position is read first.
    const element = toValue(target)
    if (!element) {
      return
    }
    const bounds = element.getBoundingClientRect()
    const colors = ['--accent-fill', '--accent', '--correct', '--border-strong'].map((token) =>
      readHexColor(element, token),
    )
    const { default: confetti } = await import('canvas-confetti')
    await confetti({
      ticks: 160,
      ...options,
      scalar: 0.8,
      colors,
      origin: {
        x: (bounds.left + bounds.width / 2) / window.innerWidth,
        y: (bounds.top + bounds.height / 2) / window.innerHeight,
      },
    })
  }

  return { celebrate }
}
