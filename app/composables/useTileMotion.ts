import { useResizeObserver } from '@vueuse/core'
import { computed, nextTick, watch } from 'vue'
import type { ShallowRef } from 'vue'

import { animate, stagger } from '#nanime/utils'
import type { TranslationSession } from '~/composables/useTranslationSession'
import { useEffectsStore } from '~/stores/profile/effects'

interface TileMotionOptions {
  /** Box that scrolls the words when the screen has little height. */
  frame: Readonly<ShallowRef<HTMLElement | null>>
  /** Parent of the word boxes. */
  tiles: Readonly<ShallowRef<HTMLElement | null>>
  /** Whether the boxes of the finished sentence are still drawn. */
  isLeaving: () => boolean
  /** Called when those boxes are gone, to draw the next ones. */
  onLeft: () => void
  /** Session whose words are shown. */
  session: () => TranslationSession
}

/**
 * Keep the word being typed in view, slide the boxes when an alternative changes them, and swap
 * the boxes of a finished sentence for those of the next.
 */
export function useTileMotion(options: TileMotionOptions) {
  const effects = useEffectsStore()
  const { tileMorph, tileEntrance, tileExit } = useAppConfig().typing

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

  /** Take the finished boxes away, and only then bring in the next ones. */
  async function swapTiles() {
    if (effects.isReduced) {
      return
    }
    await nextTick()
    if (options.isLeaving()) {
      await leaveTiles()
      options.onLeft()
      await nextTick()
    }
    enterTiles()
  }

  function leaveTiles() {
    return new Promise<void>((resolve) => {
      animate(options.tiles.value?.children ?? [], {
        opacity: 0,
        y: tileExit.drop,
        duration: tileExit.durationMs,
        delay: stagger([0, tileExit.spreadMs], { from: 'last' }),
        endDelay: tileExit.restMs,
        ease: 'in(2)',
        onComplete: () => resolve(),
      })
    })
  }

  function enterTiles() {
    const boxes = [...(options.tiles.value?.children ?? [])]
    if (boxes.length === 0) {
      return
    }
    animate(boxes, {
      opacity: { from: 0, to: 1 },
      y: { from: tileEntrance.rise, to: 0 },
      scale: { from: tileEntrance.scale, to: 1 },
      duration: tileEntrance.durationMs,
      delay: stagger(tileEntrance.staggerMs),
      ease: 'out(3)',
      // Eases the whole run, so the last boxes settle more softly than the first.
      playbackEase: 'out(2)',
      onComplete: (animation) => animation.revert(),
    })
  }

  watch([sentenceIndex, wordIndex], revealActiveTile)
  // Compared by sentence and not by position, since a new sentence can take the old one's position.
  watch([sentence, activeTokens, alternativeSpelling], ([current], [previous]) =>
    current === previous ? morphTiles() : swapTiles(),
  )

  useResizeObserver(options.frame, revealActiveTile)
}
