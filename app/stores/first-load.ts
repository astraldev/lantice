import { defineStore, skipHydrate } from 'pinia'
import { computed, onScopeDispose, shallowReactive, shallowRef } from 'vue'

import { usePracticeHistoryStore } from '~/practice/stores/records/practice-history'
import { useWordsStore } from '~/practice/stores/records/words'
import { useSettingsStore } from '~/stores/profile/settings'

type Condition = () => boolean

/** Decides when the loading screen of a first visit can go. */
export const useFirstLoadStore = defineStore('first-load', () => {
  const settings = useSettingsStore()
  const historyStore = usePracticeHistoryStore()
  const wordsStore = useWordsStore()

  const conditions = shallowReactive(new Set<Condition>())
  const isDone = shallowRef(false)

  const isPageReady = computed(
    () =>
      settings.isCourseReady &&
      historyStore.isReady &&
      wordsStore.isReady &&
      [...conditions].every((isMet) => isMet()),
  )

  /**
   * Keep the loading screen until `isMet` returns true or the calling component is removed.
   */
  function waitFor(isMet: Condition) {
    if (import.meta.server || isDone.value) {
      return
    }
    conditions.add(isMet)
    onScopeDispose(() => conditions.delete(isMet))
  }

  function finish() {
    isDone.value = true
  }

  return {
    isDone: skipHydrate(isDone),
    isPageReady: skipHydrate(isPageReady),
    waitFor,
    finish,
  }
})
