import type { TransitionProps } from 'vue'

import { animate, stagger } from '#nanime/utils'
import { useEffectsStore } from '~/stores/profile/effects'

/** The old page fades out, then the parts of the new one rise into place one after another. */
const pageTransition: TransitionProps = {
  mode: 'out-in',
  css: false,
  onLeave(page, done) {
    if (useEffectsStore().isReduced) {
      done()
      return
    }
    animate(page, {
      opacity: 0,
      duration: 110,
      ease: 'out(2)',
      onComplete: done,
    })
  },
  onEnter(page, done) {
    if (useEffectsStore().isReduced || page.children.length === 0) {
      done()
      return
    }
    // A list marked `data-stagger` enters item by item.
    const parts = [...page.children].flatMap((part) =>
      part.hasAttribute('data-stagger') ? [...part.children] : part,
    )
    // A part with its own entrance starts hidden, so the end values cannot be read from it.
    animate(parts, {
      opacity: { from: 0, to: 1 },
      y: { from: 18, to: 0 },
      duration: 420,
      delay: stagger(55),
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
