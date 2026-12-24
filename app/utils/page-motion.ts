import { animate, stagger } from '#nanime/utils'

/** Fade out a page, or everything in it but the parts marked `data-stays`. */
export function fadeOut(page: Element, onComplete: () => void) {
  const parts = page.querySelector('[data-stays]')
    ? [...page.children].filter((part) => !part.hasAttribute('data-stays'))
    : page
  return animate(parts, { opacity: 0, duration: 160, ease: 'out(2)', onComplete })
}

/**
 * Bring in a page on one timeline: every part once, in reading order. The children of an element
 * marked `data-stagger` are parts of their own, and one marked `data-stays` is left alone.
 */
export function bringIn(page: Element, onComplete?: () => void) {
  const parts = [...page.children].flatMap(listParts).filter(isOnScreen)
  if (parts.length === 0) {
    onComplete?.()
    return
  }
  // A part with its own entrance starts hidden, so the end values cannot be read from it.
  animate(parts, {
    opacity: { from: 0, to: 1 },
    y: { from: 14, to: 0 },
    scale: { from: 0.98, to: 1 },
    duration: 560,
    // The new layout rests for a moment, still empty, before anything comes in.
    delay: stagger(60, { start: 180 }),
    ease: 'out(3)',
    // Eases the whole run, so the last parts settle more softly than the first.
    playbackEase: 'out(1.5)',
    onComplete(animation) {
      // A leftover transform would keep `position: sticky` and dialogs from working inside.
      animation.revert()
      onComplete?.()
    },
  })
}

function listParts(part: Element): Element[] {
  if (part.hasAttribute('data-stays')) {
    return []
  }
  const isSplit =
    part.hasAttribute('data-stagger') || part.querySelector('[data-stagger]') !== null
  return isSplit ? [...part.children].flatMap(listParts) : [part]
}

function isOnScreen(part: Element): boolean {
  return part.getBoundingClientRect().top < window.innerHeight
}
