import { useElementSize } from '@vueuse/core'
import { computed, shallowRef, watch } from 'vue'
import type { ShallowRef } from 'vue'

import { readWordWindow } from '~/utils/practice/word-window'

interface WordWindowOptions {
  /** Parent of the word boxes, which carry `data-layout-id`. */
  tiles: Readonly<ShallowRef<HTMLElement | null>>
  /** `data-layout-id` of every word in the sentence. */
  ids: () => string[]
  /** Position of the word being typed. */
  active: () => number
  /** Height the words can take, or none when they may take any. */
  height: () => number | undefined
  /** Show every word before the active one. */
  showsEarlier: () => boolean
}

/** Words of a sentence that fit on the screen. All of them are drawn once, to measure them. */
export function useWordWindow(options: WordWindowOptions) {
  const { wordWindow } = useAppConfig().typing
  const { width } = useElementSize(options.tiles)
  const widths = shallowRef(new Map<string, number>())
  const line = shallowRef({ height: 0, gap: 0 })

  function measure() {
    const tiles = options.tiles.value
    const boxes = [...(tiles?.querySelectorAll<HTMLElement>('[data-layout-id]') ?? [])]
    if (!tiles || !boxes[0]) {
      return
    }
    const gap = Number.parseFloat(getComputedStyle(tiles).columnGap) || 0
    line.value = { height: boxes[0].offsetHeight, gap }
    // A word that is folded away keeps the width it had.
    widths.value = new Map([
      ...widths.value,
      ...boxes.map((box) => [box.dataset.layoutId ?? '', box.offsetWidth] as const),
    ])
  }

  // Runs before the browser draws, so the whole sentence never flashes.
  watch([() => options.ids().join(), options.active, width], measure, {
    flush: 'post',
    immediate: true,
  })

  return computed(() => {
    const ids = options.ids()
    const height = options.height()
    const known = ids.map((id) => widths.value.get(id)).filter((item) => item !== undefined)
    const { height: lineHeight, gap } = line.value
    if (height === undefined || width.value === 0 || known.length < ids.length) {
      return { start: 0, end: ids.length }
    }
    return readWordWindow({
      active: options.active(),
      widths: known,
      showsEarlier: options.showsEarlier(),
      room: {
        width: width.value,
        lines: Math.max(1, Math.floor((height + gap) / (lineHeight + gap))),
        gap,
      },
      sizes: wordWindow,
    })
  })
}
