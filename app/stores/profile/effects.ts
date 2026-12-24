import { useLocalStorage, usePreferredReducedMotion } from '@vueuse/core'
import { defineStore, skipHydrate } from 'pinia'
import { computed } from 'vue'

/** Also read in `nuxt.config.ts`, before the page is drawn. */
const STORAGE_KEY = 'effects'

/** Animations and confetti. Kept on this device, since each one may need its own choice. */
export const useEffectsStore = defineStore('effects', () => {
  const isEnabled = useLocalStorage(STORAGE_KEY, true, { initOnMounted: true })
  const systemMotion = usePreferredReducedMotion()
  /** True when nothing should move, by choice here or in the system settings. */
  const isReduced = computed(() => !isEnabled.value || systemMotion.value === 'reduce')

  return { isEnabled: skipHydrate(isEnabled), isReduced }
})
