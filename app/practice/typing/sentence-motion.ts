import { nextTick } from 'vue'

import { animate, stagger } from '#nanime/utils'
import { useSettingsStore } from '~/stores/profile/settings'

/** Bring the words of a sentence in one after another: each fades in, rises and scales up. */
export async function enterSentence(sentence: Element, done: () => void) {
  if (useSettingsStore().isMotionReduced) {
    done()
    return
  }
  // Waits until the words that do not fit have folded away, so only the shown ones are animated.
  await nextTick()
  animate(sentence.children, {
    opacity: [0, 1],
    y: [12, 0],
    scale: [0.98, 1],
    duration: 680,
    delay: stagger(80),
    ease: 'out(3)',
    // Slows the whole sequence down towards its end, not only each word.
    playbackEase: 'out(2)',
    onComplete: done,
  })
}

/** Fade the words of a finished sentence out downwards, from the last to the first. */
export function leaveSentence(sentence: Element, done: () => void) {
  if (useSettingsStore().isMotionReduced) {
    done()
    return
  }
  animate(sentence.children, {
    opacity: 0,
    y: 12,
    duration: 180,
    delay: stagger([0, 120], { from: 'last' }),
    endDelay: 60,
    ease: 'in(2)',
    onComplete: done,
  })
}
