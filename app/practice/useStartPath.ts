import { computed, toValue } from 'vue'
import type { MaybeRefOrGetter } from 'vue'

import { formatPracticePath } from '~/practice/route'
import { hasPlace, usePracticeHistoryStore } from '~/practice/stores/records/practice-history'
import { useSettingsStore } from '~/stores/profile/settings'

/**
 * Page that starts a story of the saved course. An unfinished story goes on at once. Any other
 * one opens its settings first.
 */
export function useStartPath(storyId: MaybeRefOrGetter<string>) {
  const settings = useSettingsStore()
  const historyStore = usePracticeHistoryStore()

  return computed(() => {
    const id = toValue(storyId)
    const session = historyStore.findSession({
      storyId: id,
      direction: settings.course.direction,
    })
    return hasPlace(session)
      ? formatPracticePath({ ...settings.course, storyId: id })
      : `/onboarding?step=5&story=${id}`
  })
}
