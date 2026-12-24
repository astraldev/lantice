import { useResizeObserver } from '@vueuse/core'
import { computed, nextTick, watch } from 'vue'
import type { ShallowRef } from 'vue'

import type { TranslationSession } from '~/composables/useTranslationSession'
import { useEffectsStore } from '~/stores/profile/effects'

interface TileMotionOptions {
  /** Box that scrolls the words when the screen has little height. */
  frame: Readonly<ShallowRef<HTMLElement | null>>
  /** Parent of the word boxes. */
  tiles: Readonly<ShallowRef<HTMLElement | null>>
  /** Session whose words are shown. */
  session: () => TranslationSession
}

/** Keep the word being typed in view, and slide the boxes when an alternative changes them. */
export function useTileMotion(options: TileMotionOptions) {
  const effects = useEffectsStore()
  const { tileMorph } = useAppConfig().typing

  const tileLayout = useAnimeLayout(options.tiles, {
    children: '[data-layout-id]',
    duration: tileMorph.durationMs,
    ease: tileMorph.ease,
    enterFrom: { opacity: 1 },
    swapAt: { opacity: 1 },
  })

  const sentenceIndex = computed(() => options.session().sentenceIndex)
  const sentence = computed(() => options.session().activeSentence)
  const wordIndex = computed(() => options.session().wordIndex)
  const activeTokens = computed(() => options.session().activeTokens)
  const alternativeSpelling = computed(() => {
    const { activeSpelling } = options.session()
    const storySpelling = activeTokens.value[wordIndex.value]?.text
    // A finished sentence has no word being typed, so nothing to resize.
    return !activeSpelling || activeSpelling === storySpelling ? undefined : activeSpelling
  })

  async function revealActiveTile() {
    await nextTick()
    const frame = options.frame.value
    const activeTile = options.tiles.value?.querySelector<HTMLElement>('[data-active]')
    if (!frame || !activeTile) {
      return
    }
    if (getComputedStyle(frame).overflowY === 'visible') {
      activeTile.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
      return
    }

    // Scrolling to the same place stops an earlier scroll that would carry the word away.
    const top = activeTile.offsetTop
    const bottom = top + activeTile.offsetHeight
    const lowest = Math.max(frame.scrollTop, bottom - frame.clientHeight)
    frame.scrollTo({ top: Math.min(top, lowest), behavior: 'smooth' })
  }

  async function morphTiles() {
    if (effects.isReduced) {
      return
    }
    await tileLayout.patch(() => undefined)
    await revealActiveTile()
  }

  watch([sentenceIndex, wordIndex], revealActiveTile)
  // A new sentence brings new boxes, even where its position is the same, as in the home page demo.
  watch([sentence, activeTokens, alternativeSpelling], ([current], [previous]) => {
    if (current === previous) {
      return morphTiles()
    }
  })

  useResizeObserver(options.frame, revealActiveTile)
}
