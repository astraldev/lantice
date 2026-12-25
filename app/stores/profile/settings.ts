import { tryOnMounted, useLocalStorage, usePreferredReducedMotion } from '@vueuse/core'
import { defineStore, skipHydrate } from 'pinia'
import { computed, shallowRef } from 'vue'

import { SUPPORTED_LANGUAGES } from '#shared/data/languages'
import type { CefrLevel, LanguageCode, StoryDirection } from '#shared/types/corpus'
import { EFFECTS_KEY } from '#shared/utils/storage-keys'
import { useAccountStore } from '~/stores/profile/account'
import { findSupportedLanguage } from '~/utils/languages'
import { DEFAULT_PREFERENCES } from '~/utils/storage/profile/profile-schema'
import type { AccountPreferences } from '~/utils/storage/profile/profile-schema'

interface Course {
  /** ISO 639-1 code of the language being practiced. */
  language: LanguageCode
  /** Level being practiced. */
  level: CefrLevel
  /** Whether the translation or the English text is typed. */
  direction: StoryDirection
}

/**
 * Everything the person can set. The typing preferences are saved in the account, which syncs.
 * The course and the effects are saved on this device only.
 */
export const useSettingsStore = defineStore('settings', () => {
  const accountStore = useAccountStore()

  /** The chosen language, level and direction, which every page uses. */
  const course = useLocalStorage<Course>(
    'course',
    { language: SUPPORTED_LANGUAGES[0].code, level: 'A1', direction: 'from-english' },
    { initOnMounted: true, mergeDefaults: true },
  )
  /** True once the saved course has been read. */
  const isCourseReady = shallowRef(false)
  const language = computed(
    () => findSupportedLanguage(course.value.language) ?? SUPPORTED_LANGUAGES[0],
  )
  tryOnMounted(() => {
    isCourseReady.value = true
  })

  /** Animations and confetti. A script in `nuxt.config.ts` reads this key before the first paint. */
  const hasEffects = useLocalStorage(EFFECTS_KEY, true, { initOnMounted: true })
  const systemMotion = usePreferredReducedMotion()
  /** True when animations are off, in the app or in the system settings. */
  const isMotionReduced = computed(() => !hasEffects.value || systemMotion.value === 'reduce')

  /** A typing preference. Setting it saves the account. */
  function bindPreference(name: keyof AccountPreferences) {
    return computed({
      // An account saved before a preference existed has no value for it.
      get: () => accountStore.account?.preferences[name] ?? DEFAULT_PREFERENCES[name],
      set: (value) =>
        void accountStore.updateAccount((account) => ({
          preferences: { ...DEFAULT_PREFERENCES, ...account.preferences, [name]: value },
        })),
    })
  }

  return {
    course: skipHydrate(course),
    language,
    isCourseReady: skipHydrate(isCourseReady),
    hasEffects: skipHydrate(hasEffects),
    isMotionReduced,
    showWordSlots: bindPreference('showWordSlots'),
    strictAccents: bindPreference('strictAccents'),
    showTimer: bindPreference('showTimer'),
  }
})
