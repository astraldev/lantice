import { onMounted, readonly, shallowRef } from 'vue'

/**
 * Read the query of the URL. Pages are built without a query, so `query` is empty and
 * `isReady` is false until the page runs in the browser.
 */
export function usePageQuery() {
  const route = useRoute()
  const isReady = shallowRef(import.meta.client && !useNuxtApp().isHydrating)

  onMounted(() => {
    isReady.value = true
  })

  function readQuery(name: string): string | undefined {
    const value = isReady.value ? route.query[name] : undefined
    return typeof value === 'string' ? value : undefined
  }

  return { isReady: readonly(isReady), readQuery }
}
