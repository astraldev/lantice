import {
  StorageSerializers,
  tryOnMounted,
  useLocalStorage,
  usePreferredReducedMotion,
} from '@vueuse/core'
import { defineStore, skipHydrate } from 'pinia'
import { computed, shallowRef } from 'vue'

import { SUPPORTED_LANGUAGES } from '#shared/data/languages'
import type { CefrLevel, LanguageCode, StoryDirection } from '#shared/types/corpus'
import { ACCENT_KEY, EFFECTS_KEY } from '#shared/utils/storage-keys'
import { useAccountStore } from '~/stores/profile/account'
import type { Accent } from '~/utils/accents'
import { findSupportedLanguage } from '~/utils/languages'
import type { Sound } from '~/utils/sounds'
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

/** What a person sees before they choose a course. */
const DEFAULT_COURSE: Course = {
  language: SUPPORTED_LANGUAGES[0].code,
  level: 'A1',
  direction: 'from-english',
}

/** What the last onboarding step starts. */
interface PracticeChoice {
  /** One whole story, or sentences taken from the stories of the level. */
  kind: 'story' | 'custom'
  /** `mixed` shuffles the sentences of all stories. `story` keeps them in reading order. */
  order: 'mixed' | 'story'
  /** Number of sentences in custom practice. */
  sentenceCount: number
}

/**
 * Everything the person can set. The typing preferences are saved in the account, which syncs.
 * The course, the practice choice, the effects, the sound and the color are saved on this device only.
 */
export const useSettingsStore = defineStore('settings', () => {
  const accountStore = useAccountStore()

  const savedCourse = useLocalStorage<Partial<Course> | null>('course', null, {
    initOnMounted: true,
    serializer: StorageSerializers.object,
  })
  /** False for a new person, and when the app does not have the saved language. */
  const hasCourse = computed(
    () => findSupportedLanguage(savedCourse.value?.language ?? '') !== undefined,
  )
  /** The language, level and direction that every page uses. */
  const course = computed<Course>(() => ({
    ...DEFAULT_COURSE,
    ...(hasCourse.value && savedCourse.value),
  }))
  const practice = useLocalStorage<PracticeChoice>(
    'practice',
    { kind: 'story', order: 'mixed', sentenceCount: 10 },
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

  /** Save what the person chose. A choice equal to the default is saved too. */
  function chooseCourse(choice: Partial<Course>) {
    savedCourse.value = { ...course.value, ...choice }
  }

  /** Animations and confetti. A script in `nuxt.config.ts` reads this key before the first paint. */
  const hasEffects = useLocalStorage(EFFECTS_KEY, true, { initOnMounted: true })
  /** What plays when a sentence is finished. */
  const sound = useLocalStorage<Sound>('sound', 'bell', { initOnMounted: true })
  /** Color of the app. A script in `nuxt.config.ts` reads this key before the first paint. */
  const accent = useLocalStorage<Accent>(ACCENT_KEY, 'red', { initOnMounted: true })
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
    course,
    hasCourse,
    chooseCourse,
    practice: skipHydrate(practice),
    language,
    isCourseReady: skipHydrate(isCourseReady),
    hasEffects: skipHydrate(hasEffects),
    sound: skipHydrate(sound),
    accent: skipHydrate(accent),
    isMotionReduced,
    showWordSlots: bindPreference('showWordSlots'),
    strictAccents: bindPreference('strictAccents'),
    showTimer: bindPreference('showTimer'),
  }
})
