import { computed } from 'vue'

import { useLoadingScreen } from '~/composables/page/useLoadingScreen'

interface BrowserDataOptions {
  /**
   * Keeps the loading screen of a first visit until the data has loaded or failed. @default
   * false
   */
  holdsFirstPage?: boolean
}

const firstPageAddon = defineUseAsyncDataAddon<BrowserDataOptions>({
  setup({ holdsFirstPage }) {
    if (!holdsFirstPage) {
      return
    }
    return ({ status }) => {
      const isRequestSettled = computed(
        () => status.value === 'success' || status.value === 'error',
      )
      useLoadingScreen(isRequestSettled)
    }
  },
})

/**
 * `useAsyncData` for data the build cannot read: progress saved in the browser, and story
 * files, which the host serves without the app server.
 */
export const useBrowserData = createUseAsyncData({
  server: false,
  addons: [firstPageAddon],
})
