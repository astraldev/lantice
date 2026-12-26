import { createGlobalState } from '@vueuse/core'
import { computed, onScopeDispose, shallowReactive, shallowRef, toValue } from 'vue'
import type { MaybeRefOrGetter } from 'vue'

const useLoadingState = createGlobalState(() => {
  const conditions = shallowReactive(new Set<() => boolean>())
  const isPageReady = computed(() => [...conditions].every((isMet) => isMet()))
  const isPageShown = shallowRef(false)
  return { conditions, isPageReady, isPageShown }
})

/**
 * The screen that covers the first page of a visit. With `condition`, it stays until that is true
 * or the calling component is removed.
 */
export function useLoadingScreen(condition?: MaybeRefOrGetter<boolean>) {
  const { conditions, isPageReady, isPageShown } = useLoadingState()

  // The server shares this state between pages, so only the browser adds to it.
  if (condition !== undefined && import.meta.client && !isPageShown.value) {
    const isMet = () => toValue(condition)
    conditions.add(isMet)
    onScopeDispose(() => conditions.delete(isMet))
  }

  function showPage() {
    isPageShown.value = true
  }

  return { isPageReady, isPageShown, showPage }
}
