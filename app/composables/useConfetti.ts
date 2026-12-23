import type { ShallowRef } from 'vue'

import { readHexColor } from '~/utils/css-color'

const COLORS = ['--accent-fill', '--accent', '--correct', '--border-strong']

export interface ConfettiOptions {
  /** Number of pieces. */
  particleCount: number
  /** Angle the pieces fan out over, in degrees. */
  spread: number
  /** Launch speed. */
  startVelocity: number
}

/** Throw confetti in the theme's colors from the middle of an element. */
export function useConfetti(target: Readonly<ShallowRef<HTMLElement | null>>) {
  async function celebrate(options: ConfettiOptions) {
    const { default: confetti } = await import('canvas-confetti')
    const element = target.value
    if (!element) {
      return
    }
    const bounds = element.getBoundingClientRect()
    await confetti({
      ...options,
      scalar: 0.8,
      ticks: 160,
      colors: COLORS.map((token) => readHexColor(element, token)),
      disableForReducedMotion: true,
      origin: {
        x: (bounds.left + bounds.width / 2) / window.innerWidth,
        y: (bounds.top + bounds.height / 2) / window.innerHeight,
      },
    })
  }

  return { celebrate }
}
