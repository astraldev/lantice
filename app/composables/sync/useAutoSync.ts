import { watchDebounced } from '@vueuse/core'
import { sumBy } from 'es-toolkit'
import { shallowRef, watch } from 'vue'

import { useDeviceLinkLoader } from '~/composables/sync/useDeviceLinkLoader'
import { usePairedDevicesStore } from '~/stores/profile/paired-devices'
import { useProfileStore } from '~/stores/profile/profile'
import { useSavedChangesStore } from '~/stores/profile/saved-changes'
import type { DeviceConnection } from '~/utils/sync/device-link'

/** Copy each change to paired devices while the app is open, and take in theirs. */
export function useAutoSync() {
  const profileStore = useProfileStore()
  const savedChanges = useSavedChangesStore()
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
        readText: () => profileStore.exportProfile(),
        onText: async (text) => {
          pairedDevices.isSyncing = true
          await profileStore.importProfile(text)
        },
        onDevicesChange() {
          pairedDevices.connectedCount = sumBy(
            connections.value,
            (connection) => connection.deviceCount,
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
    const text = await profileStore.exportProfile()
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

  watchDebounced(() => savedChanges.editCount, sendChanges, { debounce: 500 })
}
