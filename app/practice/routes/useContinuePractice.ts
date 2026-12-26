import { computed } from 'vue'

import { storyPaths } from '~/practice/routes/story-paths'
import { hasPlace, usePracticeHistoryStore } from '~/practice/stores/records/practice-history'
import { useSettingsStore } from '~/stores/profile/settings'

/**
 * Path and label for a button that opens the unfinished story of the course, or the list of
 * stories.
 */
export function useContinuePractice() {
  const settings = useSettingsStore()
  const historyStore = usePracticeHistoryStore()

  const openSession = computed(() => {
    const { language, level, direction } = settings.course
    const latest = historyStore.sessions.find(
      (item) =>
        item.language === language &&
        item.level === level &&
        (item.direction ?? 'from-english') === direction,
    )
    return hasPlace(latest) ? latest : undefined
  })

  const path = computed(() =>
    openSession.value ? storyPaths.typing(openSession.value) : '/practice',
  )
  const label = computed(() => (openSession.value ? 'Continue story' : 'Start practicing'))
  const hasPracticed = computed(() => historyStore.sessions.length > 0)

  return { path, label, hasPracticed }
}
