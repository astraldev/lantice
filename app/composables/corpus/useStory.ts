import { computed, toValue } from 'vue'
import type { MaybeRefOrGetter } from 'vue'

import type { CorpusLevel, Story, StoryDirection } from '#shared/types/corpus'
import { formatLevelPath } from '#shared/utils/corpus-paths'
import { orientStory } from '#shared/utils/orient-story'
import { useCorpusLevel } from '~/composables/corpus/useCorpusLevel'
import { useLoadingScreen } from '~/composables/page/useLoadingScreen'
import { useBrowserData } from '~/composables/useBrowserData'

interface StoryOptions extends CorpusLevel {
  /** Story to open. @default the first story of the level */
  storyId?: string
  /** Side of the story to type. */
  direction: StoryDirection
}

/** Load the stories of one level and open one of them. */
export function useStory(options: MaybeRefOrGetter<StoryOptions>) {
  const { stories, error: listError } = useCorpusLevel(options)
  const details = computed(() => {
    const { storyId } = toValue(options)
    return storyId ? stories.value.find((item) => item.id === storyId) : stories.value[0]
  })
  const path = computed(() =>
    details.value ? `${formatLevelPath(toValue(options))}/${details.value.id}.json` : '',
  )
  const { data, error: storyError } = useBrowserData(
    () => path.value || 'no-story',
    async () => (path.value ? $fetch<Story>(path.value) : null),
    { default: () => null },
  )
  const story = computed(() =>
    data.value ? orientStory(data.value, toValue(options).direction) : null,
  )
  /** True when a request failed, or when the link names a story that was removed. */
  const hasFailed = computed(() => {
    const isMissing = stories.value.length > 0 && !details.value
    return isMissing || Boolean(listError.value ?? storyError.value)
  })
  const isStorySettled = computed(() => hasFailed.value || Boolean(story.value))
  useLoadingScreen(isStorySettled)
  return { stories, details, story, hasFailed }
}
