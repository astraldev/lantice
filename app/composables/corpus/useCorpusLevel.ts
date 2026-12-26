import { computed, toValue } from 'vue'
import type { MaybeRefOrGetter } from 'vue'

import type { CorpusLevel, StoryListItem } from '#shared/types/corpus'
import { formatLevelPath } from '#shared/utils/corpus-paths'
import { useBrowserData } from '~/composables/useBrowserData'

/** Read the stories of one level. */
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
