import { computed } from 'vue'

import { useCourseStore } from '~/stores/practice/course'
import { usePracticeHistoryStore } from '~/stores/practice/practice-history'
import { formatPracticePath } from '~/utils/practice/route'

/** Path and label of a button that opens the course's unfinished story, or the stories page. */
export function useContinuePractice() {
  const courseStore = useCourseStore()
  const historyStore = usePracticeHistoryStore()

  const openSession = computed(() => {
    const { language, level, direction } = courseStore.course
    const latest = historyStore.sessions.find(
      (item) =>
        item.language === language &&
        item.level === level &&
        (item.direction ?? 'from-english') === direction,
    )
    return latest && !latest.completed ? latest : undefined
  })

  const path = computed(() =>
    openSession.value ? formatPracticePath(openSession.value) : '/practice',
  )
  const label = computed(() => (openSession.value ? 'Continue story' : 'Start practicing'))
  const hasPracticed = computed(() => historyStore.sessions.length > 0)

  return { path, label, hasPracticed }
}
