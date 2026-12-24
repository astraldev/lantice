import type { ShallowRef } from 'vue'

import { useEffectsStore } from '~/stores/profile/effects'
import { readHexColor } from '~/utils/css-color'

const COLORS = ['--accent-fill', '--accent', '--correct', '--border-strong']

/** Size of a piece, where 1 is the package's own. */
const PIECE_SCALE = 0.8
/** How long pieces stay in the air. */
const LIFETIME_FRAMES = 160

interface ConfettiOptions {
  /** Number of pieces. */
  particleCount: number
  /** Angle the pieces fan out over, in degrees. */
  spread: number
  /** Launch speed. */
  startVelocity: number
}

/** Throw confetti in the theme's colors from the middle of an element. */
export function useConfetti(target: Readonly<ShallowRef<HTMLElement | null>>) {
  const effects = useEffectsStore()

  async function celebrate(options: ConfettiOptions) {
    if (effects.isReduced) {
      return
    }
    const { default: confetti } = await import('canvas-confetti')
    const element = target.value
    if (!element) {
      return
    }
    const bounds = element.getBoundingClientRect()
    await confetti({
      ...options,
      scalar: PIECE_SCALE,
      ticks: LIFETIME_FRAMES,
      colors: COLORS.map((token) => readHexColor(element, token)),
      origin: {
        x: (bounds.left + bounds.width / 2) / window.innerWidth,
        y: (bounds.top + bounds.height / 2) / window.innerHeight,
      },
    })
  }

  return { celebrate }
}
