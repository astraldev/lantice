import { useElementSize } from '@vueuse/core'
import { computed, shallowRef, watch } from 'vue'
import type { Ref } from 'vue'

interface WordWindowOptions {
  /** Element around the words. It scrolls on a screen with little height. */
  frame: Readonly<Ref<HTMLElement | null>>
  /** Parent of the word tiles, each with a `data-layout-id`. */
  tiles: Readonly<Ref<HTMLElement | null>>
  /** `data-layout-id` of every word in the sentence. */
  ids: () => string[]
  /** Whether the frame has a height of its own, which the words must fit. */
  hasFixedHeight: () => boolean
  /** Position of the word being typed. */
  active: () => number
  /** Letters typed for that word. They make its tile wider. */
  letters: () => string
  /** Shows every word before the active one. */
  showsEarlier: () => boolean
}

/** Height in pixels that the words may fill. A page that scrolls has no limit. */
function readRoom(frame: HTMLElement): number {
  const lesson = frame.parentElement
  const read = lesson?.firstElementChild
  if (!lesson || !read || getComputedStyle(frame).overflowY === 'visible') {
    return Infinity
  }
  const above = frame.getBoundingClientRect().top - read.getBoundingClientRect().top
  return lesson.clientHeight - above
}

/**
 * Find the words to show, from `start` up to but not including `end`. Hides as few words as
 * possible, and none when the sentence fits. All are drawn once first, to measure them.
 */
export function useWordWindow(options: WordWindowOptions) {
  const { ahead, earlierWidth, laterWidth } = useAppConfig().typing.wordWindow
  const { width } = useElementSize(options.tiles)
  const { height: lessonHeight } = useElementSize(() => options.frame.value?.parentElement)
  const widths = shallowRef(new Map<string, number>())
  const room = shallowRef({ width: 0, lines: Infinity, gap: 0 })

  function measure() {
    const frame = options.frame.value
    const tiles = options.tiles.value
    const boxes = [...(tiles?.querySelectorAll<HTMLElement>('[data-layout-id]') ?? [])]
    if (!frame || !tiles || !boxes[0]) {
      return
    }
    const height = options.hasFixedHeight() ? frame.clientHeight : readRoom(frame)
    const gap = Number.parseFloat(getComputedStyle(tiles).columnGap) || 0
    const lines = Math.floor((height + gap) / (boxes[0].offsetHeight + gap))
    room.value = { width: tiles.clientWidth, lines: Math.max(1, lines), gap }
    // A hidden word cannot be measured, so its last width stays in the list.
    widths.value = new Map([
      ...widths.value,
      ...boxes.map((box): [string, number] => [box.dataset.layoutId ?? '', box.offsetWidth]),
    ])
  }

  function fits(boxes: number[]): boolean {
    const { width: lineWidth, lines, gap } = room.value
    let line = 1
    let used = 0
    for (const box of boxes) {
      const isNewLine = used > 0 && used + gap + box > lineWidth
      line += isNewLine ? 1 : 0
      used = isNewLine || used === 0 ? box : used + gap + box
    }
    return line <= lines
  }

  // Runs before the browser paints, so words that do not fit are never seen.
  watch(
    [
      options.tiles,
      () => options.ids().join(),
      options.active,
      options.letters,
      width,
      lessonHeight,
    ],
    measure,
    { flush: 'post', immediate: true },
  )

  return computed(() => {
    const ids = options.ids()
    const active = options.active()
    const known = ids.map((id) => widths.value.get(id)).filter((item) => item !== undefined)

    function fitsBetween(start: number, end: number): boolean {
      return fits([
        ...(start > 0 ? [earlierWidth] : []),
        ...known.slice(start, end),
        ...(end < ids.length ? [laterWidth] : []),
      ])
    }

    if (known.length < ids.length || fitsBetween(0, ids.length)) {
      return { start: 0, end: ids.length }
    }

    let start = 0
    let end = Math.min(active + 1 + ahead, ids.length)
    while (start < active && !fitsBetween(start, end)) {
      start += 1
    }
    while (end > active + 1 && !fitsBetween(start, end)) {
      end -= 1
    }
    while (end < ids.length && fitsBetween(start, end + 1)) {
      end += 1
    }
    return { start: options.showsEarlier() ? 0 : start, end }
  })
}
