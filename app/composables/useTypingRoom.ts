import { useResizeObserver, useWindowSize } from '@vueuse/core'
import { shallowRef, watch } from 'vue'
import type { Ref, ShallowRef } from 'vue'

interface TypingRoomOptions {
  /** Box with the sentence to read, and the words to type below it. */
  lesson: Readonly<ShallowRef<HTMLElement | null>>
  /** Buttons that stay at the bottom of the screen. */
  tools: Readonly<ShallowRef<HTMLElement | null>>
  /** Height that a keyboard covers. */
  keyboardInset: Ref<number>
}

/** Most of the lesson that the sentence to read takes on a small screen, as `max-h-3/5` says. */
const READ_SHARE = 0.6

/** Height left for the words between the sentence to read and the buttons, without scrolling. */
export function useTypingRoom(options: TypingRoomOptions) {
  const { height: windowHeight } = useWindowSize()
  const height = shallowRef<number>()

  function measure() {
    const lesson = options.lesson.value
    const tools = options.tools.value
    const main = lesson?.parentElement
    const read = lesson?.firstElementChild
    if (!lesson || !tools || !main || !read) {
      height.value = undefined
      return
    }
    const top =
      main.getBoundingClientRect().top + window.scrollY + readLength(main, 'paddingTop')
    const bottom =
      windowHeight.value -
      options.keyboardInset.value -
      readLength(tools, 'bottom') -
      readLength(tools, 'marginTop') -
      tools.offsetHeight
    const room = bottom - top - readLength(lesson, 'paddingBottom')
    const canShrink = getComputedStyle(read).overflowY !== 'visible'
    const readHeight = canShrink
      ? Math.min(read.scrollHeight, room * READ_SHARE)
      : read.scrollHeight
    height.value = room - readHeight - readLength(lesson, 'rowGap')
  }

  useResizeObserver([options.lesson, options.tools], measure)
  watch([windowHeight, options.keyboardInset], measure, { flush: 'post' })

  return height
}

function readLength(
  element: Element,
  property: 'paddingTop' | 'paddingBottom' | 'marginTop' | 'rowGap' | 'bottom',
): number {
  return Number.parseFloat(getComputedStyle(element)[property]) || 0
}
