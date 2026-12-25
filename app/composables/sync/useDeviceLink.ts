import { onScopeDispose, ref } from 'vue'

import { useDeviceLinkLoader } from '~/composables/sync/useDeviceLinkLoader'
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

/**
 * Run a copy to or from another device. A new copy, or leaving the screen, cancels the one
 * before.
 */
export function useDeviceLink() {
  const errorText = ref('')
  const loadLink = useDeviceLinkLoader()
  let controller = new AbortController()

  /** Resolves to whether the copy finished. A cancelled copy sets no error text. */
  async function run(
    copy: (link: DeviceLink, signal: AbortSignal) => Promise<void>,
  ): Promise<boolean> {
    cancel()
    controller = new AbortController()
    const { signal } = controller
    try {
      await copy(await loadLink(), signal)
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
