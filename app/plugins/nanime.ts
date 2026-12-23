import { configureNanime } from 'nanime/vue'

export default defineNuxtPlugin((nuxtApp) => {
  configureNanime(nuxtApp.vueApp, {
    reducedMotion: 'system',
  })
})
