import { toValue } from 'vue'
import type { MaybeRefOrGetter } from 'vue'

import { useEffectsStore } from '~/stores/profile/effects'
import { readHexColor } from '~/utils/css-color'

const COLORS = ['--accent-fill', '--accent', '--correct', '--border-strong']

/** Size of a piece, where 1 is the package's own. */
const PIECE_SCALE = 0.8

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
  const effects = useEffectsStore()

  async function celebrate(options: ConfettiOptions) {
    if (effects.isReduced) {
      return
    }
    // Read first, since the element may be gone once the package has loaded.
    const element = toValue(target)
    if (!element) {
      return
    }
    const bounds = element.getBoundingClientRect()
    const colors = COLORS.map((token) => readHexColor(element, token))
    const { default: confetti } = await import('canvas-confetti')
    await confetti({
      ticks: 160,
      ...options,
      scalar: PIECE_SCALE,
      colors,
      origin: {
        x: (bounds.left + bounds.width / 2) / window.innerWidth,
        y: (bounds.top + bounds.height / 2) / window.innerHeight,
      },
    })
  }

  return { celebrate }
}
