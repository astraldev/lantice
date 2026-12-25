import { useFirstLoadStore } from '~/stores/first-load'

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
      useFirstLoadStore().waitFor(() => status.value === 'success' || status.value === 'error')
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
