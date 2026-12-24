import { onMounted, readonly, shallowRef } from 'vue'

/**
 * Read the query of the address. Static pages are built without one, so `query` stays empty and
 * `isReady` false until such a page has started in the browser.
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
