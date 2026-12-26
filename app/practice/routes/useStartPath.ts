import { computed, toValue } from 'vue'
import type { MaybeRefOrGetter } from 'vue'

import type { StoryListItem } from '#shared/types/corpus'
import { storyPaths } from '~/practice/routes/story-paths'
import { hasPlace, usePracticeHistoryStore } from '~/practice/stores/records/practice-history'
import { useSettingsStore } from '~/stores/profile/settings'

/**
 * Page that starts a story. An unfinished story goes on at once. Any other opens its settings.
 * Leads to the Stories page until the story is known.
 */
export function useStartPath(story: MaybeRefOrGetter<StoryListItem | undefined>) {
  const settings = useSettingsStore()
  const historyStore = usePracticeHistoryStore()

  return computed(() => {
    const item = toValue(story)
    if (!item) {
      return '/practice'
    }
    const { direction } = settings.course
    const address = { ...item, storyId: item.id, direction }
    return hasPlace(historyStore.findSession(address))
      ? storyPaths.typing(address)
      : storyPaths.setup(address)
  })
}
