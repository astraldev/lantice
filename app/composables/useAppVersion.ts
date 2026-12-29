import { createGlobalState, useMediaQuery } from '@vueuse/core'
import { computed, shallowRef } from 'vue'

/**
 * How a person can install the app in this browser: `ready` when the browser offered it,
 * `installed` inside the app, or where to look for it (`share-menu`, `browser-menu`, `dock`).
 * `in-app-browser` and `unsupported` cannot install it.
 */
export type InstallState =
  | 'ready'
  | 'installed'
  | 'share-menu'
  | 'browser-menu'
  | 'in-app-browser'
  | 'dock'
  | 'unsupported'

/** True after the person closed the toast. The new version stays ready to load. */
const useUpdatePostponed = createGlobalState(() => shallowRef(false))

/** Install the app, and update it to a new version. No other file uses the PWA package. */
export function useAppVersion() {
  const pwa = usePWA()
  const isUpdatePostponed = useUpdatePostponed()
  const isStandalone = useMediaQuery('(display-mode: standalone)')

  const hasUpdate = computed(() => pwa?.needRefresh ?? false)
  /** `undefined` until hydration ends, when the package starts reading the browser. */
  const installState = computed<InstallState | undefined>(() => {
    if (pwa?.isPWAInstalled === undefined) {
      return undefined
    }
    if (pwa.showInstallPrompt) {
      return 'ready'
    }
    if (isStandalone.value) {
      return 'installed'
    }
    return findInstallRoute()
  })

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
    installState,
    update,
    install,
  }
}

function findInstallRoute(): InstallState {
  const { userAgent } = navigator
  // Only iPhones and iPads have `navigator.standalone`. An iPad names itself a Mac, so touch tells
  // it apart.
  const isIphoneOrIpad = 'standalone' in navigator && navigator.maxTouchPoints > 0
  // Apps that open links themselves leave Safari out on iPhones, and add `wv` on Android.
  const isInAppBrowser =
    (isIphoneOrIpad && !userAgent.includes('Safari')) || userAgent.includes('; wv)')

  if (isInAppBrowser) {
    return 'in-app-browser'
  }
  if (isIphoneOrIpad) {
    return 'share-menu'
  }
  if ('onbeforeinstallprompt' in window || userAgent.includes('Android')) {
    return 'browser-menu'
  }
  if (userAgent.includes('Macintosh') && userAgent.includes('Safari')) {
    return 'dock'
  }
  return 'unsupported'
}
