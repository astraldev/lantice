import { nextTick, watch } from 'vue'
import type { ShallowRef, WatchSource } from 'vue'

import { useEffectsStore } from '~/stores/profile/effects'

const MORPH_DURATION_MS = 220
const MORPH_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)'
const MORPH_ID = 'tile-morph'

interface TileMorphOptions {
  /** Element that holds the tiles. Each tile carries `data-word-key`. */
  container: Readonly<ShallowRef<HTMLElement | null>>
  /** Changes that move or resize tiles, such as a typed alternative. */
  source: WatchSource<unknown>
}

/**
 * Resize and slide the tiles that stay when the words around them change, such as when a
 * two-word alternative splits a box or a contraction joins two. New tiles appear in place
 * without an animation of their own.
 */
export function useTileMorph(options: TileMorphOptions) {
  const effects = useEffectsStore()

  watch(
    options.source,
    async () => {
      const container = options.container.value
      if (!container || effects.isReduced) {
        return
      }
      // Read where each tile is drawn now, mid-animation included, so a new morph starts there.
      const before = new Map(
        readTiles(container).map(([key, tile]) => [key, tile.getBoundingClientRect()]),
      )
      await nextTick()
      for (const [key, tile] of readTiles(container)) {
        const from = before.get(key)
        for (const running of tile.getAnimations()) {
          if (running.id === MORPH_ID) {
            running.cancel()
          }
        }
        const to = tile.getBoundingClientRect()
        const isStill = from && from.left === to.left && from.top === to.top
        if (!from || (isStill && from.width === to.width)) {
          continue
        }
        tile.animate(
          [
            {
              translate: `${from.left - to.left}px ${from.top - to.top}px`,
              width: `${from.width}px`,
            },
            { translate: '0 0', width: `${to.width}px` },
          ],
          { id: MORPH_ID, duration: MORPH_DURATION_MS, easing: MORPH_EASING },
        )
      }
    },
    { flush: 'pre' },
  )
}

function readTiles(container: HTMLElement): [string, HTMLElement][] {
  return [...container.querySelectorAll<HTMLElement>('[data-word-key]')].map((tile) => [
    tile.dataset.wordKey ?? '',
    tile,
  ])
}
