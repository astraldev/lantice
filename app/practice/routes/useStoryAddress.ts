import { whenever } from '@vueuse/core'
import { computed, shallowRef } from 'vue'

import { ENGLISH } from '#shared/data/languages'
import { usePageQuery } from '~/composables/page/usePageQuery'
import { readLevel } from '~/practice/routes/story-paths'
import type { StoryAddress } from '~/practice/routes/story-paths'
import { useSettingsStore } from '~/stores/profile/settings'

/** Read the story that the address of this page names. */
export function useStoryAddress() {
  const route = useRoute()
  const { isReady, readQuery } = usePageQuery()
  const settings = useSettingsStore()

  // Older links leave the language and level out. They keep the course they were opened with.
  const openedCourse = shallowRef(settings.course)
  whenever(
    () => settings.isCourseReady,
    () => {
      openedCourse.value = settings.course
    },
    { immediate: true },
  )

  // The typing page names the language and level in its path, and the other pages in the query.
  const address = computed<Required<StoryAddress>>(() => ({
    language: readParam(route.params.lang) ?? readQuery('lang') ?? openedCourse.value.language,
    level:
      readLevel(readParam(route.params.level) ?? readQuery('level')) ??
      openedCourse.value.level,
    storyId: readQuery('story'),
    direction: readQuery('to') === ENGLISH.code ? 'to-english' : 'from-english',
  }))

  return { isReady, address }
}

function readParam(param: string | string[] | undefined): string | undefined {
  return typeof param === 'string' ? param : undefined
}
