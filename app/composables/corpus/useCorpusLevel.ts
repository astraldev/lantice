import { computed, toValue } from 'vue'
import type { MaybeRefOrGetter } from 'vue'

import type { CefrLevel, StoryListItem } from '#shared/types/corpus'
import { useBrowserData } from '~/composables/useBrowserData'

export interface CorpusLevel {
  /** ISO 639-1 language code. */
  language: string
  /** CEFR level. */
  level: CefrLevel
}

/** Public path of the folder with the stories of one level. */
export function formatLevelPath(course: CorpusLevel): string {
  return `/corpus/${course.language}/${course.level.toLowerCase()}`
}

/** Load the stories of one level. */
export function useCorpusLevel(course: MaybeRefOrGetter<CorpusLevel>) {
  const path = computed(() => `${formatLevelPath(toValue(course))}/index.json`)
  const {
    data: stories,
    error,
    status,
  } = useBrowserData(path, () => $fetch<StoryListItem[]>(path.value), {
    holdsFirstPage: true,
    default: () => [],
  })
  return { stories, error, status }
}
