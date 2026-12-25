import { animate, stagger } from '#nanime/utils'
import { useSettingsStore } from '~/stores/profile/settings'

function listParts(part: Element): Element[] {
  if (part.hasAttribute('data-stays')) {
    return []
  }
  const isSplit =
    part.hasAttribute('data-stagger') || part.querySelector('[data-stagger]') !== null
  return isSplit ? [...part.children].flatMap(listParts) : [part]
}

/** Fade out a page, except the parts marked `data-stays`. */
export function fadeOut(page: Element, onComplete: () => void) {
  if (useSettingsStore().isMotionReduced) {
    onComplete()
    return undefined
  }
  const parts = page.querySelector('[data-stays]')
    ? [...page.children].filter((part) => !part.hasAttribute('data-stays'))
    : page
  return animate(parts, { opacity: 0, duration: 160, ease: 'out(2)', onComplete })
}

/**
 * Show the parts of a page one after another, in reading order. An element marked
 * `data-stagger` counts as its separate children, and one marked `data-stays` is not animated.
 */
export function bringIn(page: Element, onComplete?: () => void) {
  if (useSettingsStore().isMotionReduced) {
    onComplete?.()
    return
  }
  const parts = [...page.children]
    .flatMap(listParts)
    .filter((part) => part.getBoundingClientRect().top < window.innerHeight)
  if (parts.length === 0) {
    onComplete?.()
    return
  }
  // A part with its own entrance starts hidden, so the end values are given and not read from
  // it.
  animate(parts, {
    opacity: { from: 0, to: 1 },
    y: { from: 14, to: 0 },
    scale: { from: 0.98, to: 1 },
    duration: 560,
    // Waits 180 ms on the empty page before the first part appears.
    delay: stagger(60, { start: 180 }),
    ease: 'out(3)',
    // Slows the whole sequence down towards its end, not only each part.
    playbackEase: 'out(1.5)',
    onComplete(animation) {
      // A `transform` left on a part breaks `position: sticky` and fixed dialogs inside it.
      animation.revert()
      onComplete?.()
    },
  })
}
