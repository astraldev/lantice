import { tryOnMounted, useLocalStorage } from '@vueuse/core'
import { defineStore, skipHydrate } from 'pinia'
import { computed, shallowRef } from 'vue'
import { DEFAULT_LANGUAGE } from '~~/shared/data/languages'
import type { CefrLevel, LanguageCode, StoryDirection } from '~~/shared/types/corpus'

import { findSupportedLanguage } from '~/utils/practice/route'

interface Course {
  /** ISO 639-1 code of the language being practiced. */
  language: LanguageCode
  /** Level being practiced. */
  level: CefrLevel
  /** Which side of a story is typed. */
  direction: StoryDirection
}

const STORAGE_KEY = 'course'
const DEFAULT_COURSE: Course = {
  language: DEFAULT_LANGUAGE.code,
  level: 'A1',
  direction: 'from-english',
}

/** Language, level, and direction the whole app shows. Pickers bind to it and pages read it. */
export const useCourseStore = defineStore('course', () => {
  const course = useLocalStorage(STORAGE_KEY, DEFAULT_COURSE, {
    initOnMounted: true,
    mergeDefaults: true,
  })
  /** True once the choice saved on this device has been read. */
  const isReady = shallowRef(false)
  const language = computed(
    () => findSupportedLanguage(course.value.language) ?? DEFAULT_LANGUAGE,
  )

  tryOnMounted(() => {
    isReady.value = true
  })

  return { course: skipHydrate(course), language, isReady: skipHydrate(isReady) }
})
