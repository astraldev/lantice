import { defineStore, skipHydrate } from 'pinia'
import { computed, onScopeDispose, shallowReactive, shallowRef } from 'vue'

import { useCourseStore } from '~/stores/practice/course'
import { usePracticeHistoryStore } from '~/stores/practice/practice-history'
import { useSkippedWordsStore } from '~/stores/practice/skipped-words'

type Condition = () => boolean

/** What the first page of a visit still waits for. The loading screen stays until it is done. */
export const useFirstLoadStore = defineStore('first-load', () => {
  const courseStore = useCourseStore()
  const historyStore = usePracticeHistoryStore()
  const wordsStore = useSkippedWordsStore()

  const conditions = shallowReactive(new Set<Condition>())
  const isDone = shallowRef(false)

  const isPageReady = computed(
    () =>
      courseStore.isReady &&
      historyStore.isReady &&
      wordsStore.isReady &&
      [...conditions].every((isMet) => isMet()),
  )

  /** Keep the loading screen until `isMet` is true, or until the caller is gone. */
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
