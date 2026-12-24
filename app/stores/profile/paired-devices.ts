import { refAutoReset, useLocalStorage } from '@vueuse/core'
import { defineStore, skipHydrate } from 'pinia'
import { computed, ref } from 'vue'

import { useAccountStore } from '~/stores/profile/account'

const STORAGE_KEY = 'paired-devices'
/** Each secret keeps a connection open, and the server limits those per browser. */
const MAX_SECRETS = 6
/** A copy takes a moment too short to see, so the sign stays on a little longer. */
const SYNCING_SIGN_MS = 1200

/** Devices that update each other without being asked. */
export const usePairedDevicesStore = defineStore('pairedDevices', () => {
  const accountStore = useAccountStore()

  /** Each secret is shared by a group of devices and lets them find each other again. */
  const secrets = useLocalStorage<string[]>(STORAGE_KEY, [], { initOnMounted: true })
  /** Paired devices that have the app open right now. */
  const connectedCount = ref(0)
  const isSyncing = refAutoReset(false, SYNCING_SIGN_MS)
  const isPaired = computed(() => secrets.value.length > 0)

  function remember(secret: string) {
    if (!secrets.value.includes(secret)) {
      secrets.value = [secret, ...secrets.value].slice(0, MAX_SECRETS)
    }
  }

  function forgetAll() {
    secrets.value = []
  }

  /** Secret to offer a new device. Reusing the first one keeps all devices in one group. */
  function offerSecret() {
    return secrets.value[0] ?? `${crypto.randomUUID()}${crypto.randomUUID()}`
  }

  /** Save the profile of a device that was just paired, and remember it. */
  async function acceptProfile(json: string) {
    const { syncSecret } = await accountStore.importProfile(json)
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
