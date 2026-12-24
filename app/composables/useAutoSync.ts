import { watchDebounced } from '@vueuse/core'
import { shallowRef, watch } from 'vue'

import { useDeviceLinkLoader } from '~/composables/useDeviceLinkLoader'
import { useAccountStore } from '~/stores/profile/account'
import { usePairedDevicesStore } from '~/stores/profile/paired-devices'
import type { DeviceConnection } from '~/utils/sync/device-link'

const SEND_DELAY_MS = 500

/** Keep paired devices up to date for as long as the app is open. */
export function useAutoSync() {
  const accountStore = useAccountStore()
  const pairedDevices = usePairedDevicesStore()
  const loadLink = useDeviceLinkLoader()
  const connections = shallowRef<DeviceConnection[]>([])

  async function connect(secrets: string[], signal: AbortSignal) {
    const link = await loadLink()
    if (signal.aborted) {
      return
    }
    connections.value = secrets.map((secret) =>
      link.connect({
        secret,
        signal,
        readText: () => accountStore.exportProfile(),
        onText: async (text) => {
          pairedDevices.isSyncing = true
          await accountStore.importProfile(text)
        },
        onDevicesChange() {
          pairedDevices.connectedCount = connections.value.reduce(
            (sum, connection) => sum + connection.deviceCount,
            0,
          )
        },
      }),
    )
  }

  async function sendChanges() {
    if (pairedDevices.connectedCount === 0) {
      return
    }
    pairedDevices.isSyncing = true
    const text = await accountStore.exportProfile()
    await Promise.all(connections.value.map((connection) => connection.send(text)))
  }

  watch(
    () => pairedDevices.secrets,
    (secrets, _previous, onCleanup) => {
      if (secrets.length === 0) {
        return
      }
      const controller = new AbortController()
      onCleanup(() => {
        controller.abort()
        connections.value = []
        pairedDevices.connectedCount = 0
      })
      void connect(secrets, controller.signal)
    },
    { immediate: true },
  )

  watchDebounced(() => accountStore.editCount, sendChanges, { debounce: SEND_DELAY_MS })
}
