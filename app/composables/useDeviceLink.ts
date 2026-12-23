import { onScopeDispose, ref } from 'vue'

import { DeviceLinkError } from '~/utils/sync/device-link'
import type { DeviceLink, DeviceLinkFailure } from '~/utils/sync/device-link'

const FAILURE_TEXTS: Record<DeviceLinkFailure, string> = {
  not_found: 'No device is showing this code. Check it and try again.',
  busy: 'Another device already used this code.',
  unreachable: 'The devices could not connect. Try the same Wi-Fi, or use a backup file.',
  declined: 'The other device chose not to send.',
  disconnected: 'The other device left. Try again.',
  not_saved: 'The progress could not be saved. Try again.',
}

/** Run one copy at a time between this device and another, ending it when the screen closes. */
export function useDeviceLink() {
  const errorText = ref('')
  const { relayUrl } = useRuntimeConfig().public
  const origin = useRequestURL().origin
  let controller = new AbortController()

  /** Returns whether the copy finished. A cancelled copy leaves no error. */
  async function run(
    copy: (link: DeviceLink, signal: AbortSignal) => Promise<void>,
  ): Promise<boolean> {
    cancel()
    controller = new AbortController()
    const { signal } = controller
    try {
      // The only place that names the package behind the link.
      const { TrysteroLink } = await import('~/utils/sync/trystero-link')
      const link = new TrysteroLink({
        relayUrl: relayUrl || `${origin.replace(/^http/, 'ws')}/_ws`,
      })
      await copy(link, signal)
      return true
    } catch (error) {
      if (signal.aborted) {
        return false
      }
      const reason = error instanceof DeviceLinkError ? error.reason : 'unreachable'
      errorText.value = FAILURE_TEXTS[reason]
      return false
    }
  }

  function cancel() {
    controller.abort()
    errorText.value = ''
  }

  onScopeDispose(cancel)

  return { errorText, run, cancel }
}
