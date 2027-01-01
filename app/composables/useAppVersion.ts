import { createGlobalState } from '@vueuse/core'
import { computed, shallowRef } from 'vue'

/** True after the person closed the toast. The new version stays ready to load. */
const useUpdatePostponed = createGlobalState(() => shallowRef(false))

/** Install the app, and update it to a new version. No other file uses the PWA package. */
export function useAppVersion() {
  const pwa = usePWA()
  const isUpdatePostponed = useUpdatePostponed()

  const hasUpdate = computed(() => pwa?.needRefresh ?? false)
  /** False inside the installed app, and until the browser has been read. */
  const canInstall = computed(() => pwa?.isPWAInstalled === false)

  async function update() {
    // The package does not reload a tab that was open before the first service worker started.
    navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), {
      once: true,
    })
    await pwa?.updateServiceWorker()
  }

  /**
   * Open the browser's install window. Returns `false` when the browser has none that a page can
   * open now.
   */
  async function install(): Promise<boolean> {
    if (navigator.install) {
      try {
        await navigator.install()
        return true
      } catch (error) {
        const wasCancelled = error instanceof DOMException && error.name === 'AbortError'
        if (wasCancelled) {
          return true
        }
        // Refused, for example in a private window. The older way may still work.
      }
    }
    // Chrome offers this window once, and again only after the page was loaded anew.
    if (!pwa?.showInstallPrompt) {
      return false
    }
    await pwa.install()
    return true
  }

  return {
    hasUpdate,
    isUpdatePostponed,
    canInstall,
    update,
    install,
  }
}
