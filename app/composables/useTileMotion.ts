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
  readSession: () => TranslationSession
}

/** Keep the word being typed in view, and slide the boxes when an alternative changes them. */
export function useTileMotion(options: TileMotionOptions) {
  const effects = useEffectsStore()
  const { tileMorph } = useAppConfig().typing

  // A new word box appears in place. Only the boxes that stay slide and resize.
  const layout = useAnimeLayout(options.tiles, {
    children: '[data-layout-id]',
    duration: tileMorph.durationMs,
    ease: tileMorph.ease,
    enterFrom: { opacity: 1 },
    swapAt: { opacity: 1 },
  })

  const sentenceIndex = computed(() => options.readSession().sentenceIndex)
  /** The spelling being typed when it differs from the story's word, which resizes its box. */
  const alternativeSpelling = computed(() => {
    const { activeTokens, activeSpelling, wordIndex } = options.readSession()
    return activeTokens[wordIndex]?.text === activeSpelling ? undefined : activeSpelling
  })

  async function revealActiveTile() {
    await nextTick()
    const frame = options.frame.value
    const activeTile = options.tiles.value?.querySelector<HTMLElement>('[data-active]')
    if (!activeTile || !frame) {
      return
    }
    if (getComputedStyle(frame).overflowY === 'visible') {
      activeTile.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
      return
    }
    // With little height only the words' frame scrolls, and only as far as the word needs. A
    // scroll to where it already is stops an earlier scroll that would carry the word away.
    const top = activeTile.offsetTop
    const lowest = Math.max(
      frame.scrollTop,
      top + activeTile.offsetHeight - frame.clientHeight,
    )
    frame.scrollTo({ top: Math.min(top, lowest), behavior: 'smooth' })
  }

  watch(
    [sentenceIndex, () => options.readSession().activeTokens, alternativeSpelling],
    async ([sentence], [previousSentence]) => {
      if (effects.isReduced || sentence !== previousSentence) {
        return
      }
      await layout.patch(() => undefined)
      // The boxes are measured in their final place only once they stop moving.
      await revealActiveTile()
    },
  )
  watch([sentenceIndex, () => options.readSession().wordIndex], revealActiveTile)
  // A keyboard that opens shrinks the frame and can cover the word.
  useResizeObserver(options.frame, revealActiveTile)
}
