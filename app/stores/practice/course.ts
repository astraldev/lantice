import { tryOnMounted, useLocalStorage } from '@vueuse/core'
import { defineStore, skipHydrate } from 'pinia'
import { computed, shallowRef } from 'vue'
import { SUPPORTED_LANGUAGES } from '~~/shared/data/languages'
import type { CefrLevel } from '~~/shared/types/corpus'

import { findSupportedLanguage } from '~/utils/practice/route'

export interface Course {
  /** ISO 639-1 code of the language being practiced. */
  language: string
  /** Level being practiced. */
  level: CefrLevel
}

const STORAGE_KEY = 'course'
const DEFAULT_COURSE: Course = { language: 'fr', level: 'A1' }

/** Language and level the whole app shows. Pickers bind to it and pages read it. */
export const useCourseStore = defineStore('course', () => {
  const course = useLocalStorage<Course>(STORAGE_KEY, DEFAULT_COURSE, {
    initOnMounted: true,
    mergeDefaults: true,
  })
  /** True once the choice saved on this device has been read. */
  const isReady = shallowRef(false)
  const language = computed(
    () => findSupportedLanguage(course.value.language) ?? SUPPORTED_LANGUAGES[0],
  )

  tryOnMounted(() => {
    isReady.value = true
  })

  return { course: skipHydrate(course), language, isReady: skipHydrate(isReady) }
})
