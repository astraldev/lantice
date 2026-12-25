import { refAutoReset, useLocalStorage } from '@vueuse/core'
import { defineStore, skipHydrate } from 'pinia'
import { computed, ref } from 'vue'

import { useProfileStore } from '~/stores/profile/profile'

/** The devices this one syncs with automatically. */
export const usePairedDevicesStore = defineStore('pairedDevices', () => {
  const profileStore = useProfileStore()
  const { maxSecrets } = useAppConfig().sync

  /** One secret per group of paired devices. Devices with the same secret find each other. */
  const secrets = useLocalStorage<string[]>('paired-devices', [], { initOnMounted: true })
  /** Number of paired devices that have the app open. */
  const connectedCount = ref(0)
  /** Stays true for 1.2 seconds, because a copy is too quick for the sign to be seen. */
  const isSyncing = refAutoReset(false, 1200)
  const isPaired = computed(() => secrets.value.length > 0)

  function remember(secret: string) {
    if (!secrets.value.includes(secret)) {
      secrets.value = [secret, ...secrets.value].slice(0, maxSecrets)
    }
  }

  function forgetAll() {
    secrets.value = []
  }

  /**
   * Return the secret for a new device. Reusing the first one keeps all devices in one group.
   */
  function offerSecret() {
    return secrets.value[0] ?? `${crypto.randomUUID()}${crypto.randomUUID()}`
  }

  /** Merge the profile of a newly paired device, and remember its secret. */
  async function acceptProfile(json: string) {
    const { syncSecret } = await profileStore.importProfile(json)
    if (syncSecret) {
      remember(syncSecret)
    }
  }

  return {
    secrets: skipHydrate(secrets),
    connectedCount,
    isSyncing,
    isPaired,
    remember,
    forgetAll,
    offerSecret,
    acceptProfile,
  }
})
