import type { TransitionProps } from 'vue'

import { bringIn, fadeOut } from '~/utils/page-motion'

/** The old page fades out, then the parts of the new one rise into place one after another. */
const transition: TransitionProps = {
  mode: 'out-in',
  css: false,
  onLeave: fadeOut,
  onEnter: bringIn,
}

// Nuxt's config takes only plain values, so a transition with functions is set on each route.
export default defineNuxtRouteMiddleware((to) => {
  to.meta.pageTransition = transition
  to.meta.layoutTransition = transition
})
