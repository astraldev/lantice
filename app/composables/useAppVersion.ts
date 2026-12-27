import { createGlobalState } from '@vueuse/core'
import { computed, shallowRef } from 'vue'

/** True after the person closed the toast. The new version stays ready to load. */
const useUpdatePostponed = createGlobalState(() => shallowRef(false))

/** Install the app, and update it to a new version. No other file uses the PWA package. */
export function useAppVersion() {
  const pwa = usePWA()
  const isUpdatePostponed = useUpdatePostponed()

  const hasUpdate = computed(() => pwa?.needRefresh ?? false)
  const canInstall = computed(() => pwa?.showInstallPrompt ?? false)
  // Only iPhones and iPads have `navigator.standalone`. They install an app from the Share
  // menu.
  const canAddFromShareMenu = computed(
    () => pwa?.isPWAInstalled === false && 'standalone' in navigator,
  )

  async function update() {
    // The package does not reload a tab that was open before the first service worker started.
    navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), {
      once: true,
    })
    await pwa?.updateServiceWorker()
  }

  async function install() {
    await pwa?.install()
  }

  return {
    hasUpdate,
    isUpdatePostponed,
    canInstall,
    canAddFromShareMenu,
    update,
    install,
  }
}
