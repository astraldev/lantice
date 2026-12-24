import type { TransitionProps } from 'vue'

import { useEffectsStore } from '~/stores/profile/effects'
import { bringIn, fadeOut } from '~/utils/page-motion'

/** The old page fades out, then the parts of the new one rise into place one after another. */
const pageTransition: TransitionProps = {
  mode: 'out-in',
  css: false,
  onLeave(page, done) {
    if (useEffectsStore().isReduced) {
      done()
      return
    }
    fadeOut(page, done)
  },
  onEnter(page, done) {
    if (useEffectsStore().isReduced) {
      done()
      return
    }
    bringIn(page, done)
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
