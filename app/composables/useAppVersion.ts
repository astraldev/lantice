import { computed } from 'vue'

/** Installing the app and moving to a newer version. The only file that knows the PWA package. */
export function useAppVersion() {
  const pwa = usePWA()

  const hasUpdate = computed(() => pwa?.needRefresh ?? false)
  const canInstall = computed(() => pwa?.showInstallPrompt ?? false)
  // `standalone` is how an iPhone or iPad shows itself, and there people install from the Share menu.
  const canAddFromShareMenu = computed(
    () => pwa?.isPWAInstalled === false && 'standalone' in navigator,
  )

  async function update() {
    // The package skips this reload in a tab that was open before the first worker started.
    navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), {
      once: true,
    })
    await pwa?.updateServiceWorker()
  }

  async function postponeUpdate() {
    await pwa?.cancelPrompt()
  }

  async function install() {
    await pwa?.install()
  }

  return { hasUpdate, canInstall, canAddFromShareMenu, update, postponeUpdate, install }
}
