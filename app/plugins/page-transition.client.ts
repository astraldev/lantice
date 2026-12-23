import type { TransitionProps } from 'vue'

import { animate, stagger } from '#nanime/utils'

const LEAVE_DURATION_MS = 110
const ENTER_DURATION_MS = 420
const ENTER_STAGGER_MS = 55
const ENTER_OFFSET_PX = 18

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** The old page fades out, then the parts of the new one rise into place one after another. */
const pageTransition: TransitionProps = {
  mode: 'out-in',
  css: false,
  onLeave(page, done) {
    if (prefersReducedMotion()) {
      done()
      return
    }
    animate(page, {
      opacity: 0,
      duration: LEAVE_DURATION_MS,
      ease: 'out(2)',
      onComplete: done,
    })
  },
  onEnter(page, done) {
    if (prefersReducedMotion() || page.children.length === 0) {
      done()
      return
    }
    animate(page.children, {
      opacity: { from: 0 },
      y: { from: ENTER_OFFSET_PX },
      duration: ENTER_DURATION_MS,
      delay: stagger(ENTER_STAGGER_MS),
      ease: 'out(3)',
      onComplete(animation) {
        // A leftover transform would keep `position: sticky` and dialogs from working inside.
        animation.revert()
        done()
      },
    })
  },
}

export default defineNuxtPlugin(() => {
  addRouteMiddleware(
    'page-transition',
    (to) => {
      to.meta.pageTransition = pageTransition
      to.meta.layoutTransition = pageTransition
    },
    { global: true },
  )
})
