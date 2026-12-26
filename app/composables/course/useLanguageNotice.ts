import { useSessionStorage, whenever } from '@vueuse/core'
import { computed, toValue } from 'vue'
import type { MaybeRefOrGetter } from 'vue'

import type { CorpusLevel, StoryDirection } from '#shared/types/corpus'
import { useLanguageChange } from '~/composables/course/useLanguageChange'
import { useSettingsStore } from '~/stores/profile/settings'
import { findSupportedLanguage } from '~/utils/languages'

interface LinkedStory extends CorpusLevel {
  /** Side to type, when the link names one. */
  direction?: StoryDirection
}

/**
 * Decide whether a story from a link opens at once. When it is not in the language the person
 * practices, a page asks first.
 */
export function useLanguageNotice(story: MaybeRefOrGetter<LinkedStory | undefined>) {
  const settings = useSettingsStore()
  const isFromLink = Boolean(useNuxtApp().isHydrating)

  /** Languages of the stories to open without asking, until the tab is closed. */
  const allowedLanguages = useSessionStorage('allowed-languages', new Set<string>())

  const storyLanguage = computed(() => toValue(story)?.language)
  const isOtherLanguage = computed(
    () =>
      settings.isCourseReady &&
      settings.hasCourse &&
      storyLanguage.value !== undefined &&
      storyLanguage.value !== settings.course.language,
  )
  const needsNotice = computed(
    () => isOtherLanguage.value && !allowedLanguages.value.has(storyLanguage.value ?? ''),
  )

  function allowStoryLanguage() {
    allowedLanguages.value.add(storyLanguage.value ?? '')
  }

  /** Practice the language and level of the story from now on, and the side to type if it names one. */
  function practiceStoryLanguage() {
    const language = findSupportedLanguage(storyLanguage.value ?? '')?.code
    if (language) {
      const { level, direction = settings.course.direction } = {
        ...settings.course,
        ...toValue(story),
      }
      settings.chooseCourse({ language, level, direction })
    }
  }

  // A story that is already open stays open after a change, such as its summary.
  useLanguageChange((previous) => {
    if (previous === storyLanguage.value) {
      allowStoryLanguage()
    }
  })

  // A person who opened the story from inside the app knows its language, so no page asks.
  whenever(() => isOtherLanguage.value && !isFromLink, allowStoryLanguage, {
    immediate: true,
  })

  // The first story that a new person opens decides what they practice.
  whenever(
    () => settings.isCourseReady && !settings.hasCourse && storyLanguage.value !== undefined,
    practiceStoryLanguage,
    { immediate: true },
  )

  return { isOtherLanguage, needsNotice, allowStoryLanguage, practiceStoryLanguage }
}
