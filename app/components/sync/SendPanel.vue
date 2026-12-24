<script setup lang="ts">
import { useConfirmDialog } from '@vueuse/core'
import { renderSVG } from 'uqr'
import { computed, onMounted, ref, shallowRef } from 'vue'

import { useDeviceLink } from '~/composables/useDeviceLink'
import { useAccountStore } from '~/stores/profile/account'
import { usePairedDevicesStore } from '~/stores/profile/paired-devices'
import { PairingCode } from '~/utils/sync/pairing-code'

type SendStep = 'waiting' | 'asking' | 'sending' | 'done'

const BACKUP_FILE_NAME = 'practice-language-backup.json'

const emit = defineEmits<{
  finished: []
}>()

const { origin } = useRequestURL()
const accountStore = useAccountStore()
const pairedDevices = usePairedDevicesStore()
const { errorText, run } = useDeviceLink()
const secret = pairedDevices.offerSecret()
const { reveal, confirm, cancel } = useConfirmDialog()

const step = ref<SendStep>('waiting')
const code = shallowRef(PairingCode.createRandom())
const qrCode = computed(() => renderSVG(origin + code.value.path))

async function answerRequest() {
  step.value = 'asking'
  const { isCanceled } = await reveal()
  if (isCanceled) {
    return null
  }
  step.value = 'sending'
  return accountStore.exportProfile({ syncSecret: secret })
}

async function start() {
  const pairingCode = PairingCode.createRandom()
  code.value = pairingCode
  step.value = 'waiting'
  const isSent = await run((link, signal) =>
    link.share({ code: pairingCode.value, signal, onRequest: answerRequest }),
  )
  if (isSent) {
    pairedDevices.remember(secret)
    step.value = 'done'
  }
}

async function downloadBackup() {
  const file = new Blob([await accountStore.exportProfile()], { type: 'application/json' })
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = BACKUP_FILE_NAME
  link.click()
  URL.revokeObjectURL(url)
}

onMounted(start)
</script>

<template>
  <SyncStatus v-if="errorText" icon="lucide:unplug" :text="errorText">
    <UiButton data-action="save-backup" button-class="mr-auto" @click="downloadBackup"
      >Save a backup file</UiButton
    >
    <UiButton data-action="retry-sync" variant="primary" @click="start">Try again</UiButton>
  </SyncStatus>

  <div v-else-if="step === 'waiting'" class="flex animate-appear flex-col gap-8">
    <div class="flex items-center gap-8 max-sm:flex-col max-sm:items-start max-sm:gap-6">
      <div
        class="size-40 shrink-0 overflow-hidden rounded-2xl border border-(--border-subtle)"
        aria-hidden="true"
        v-html="qrCode"
      />
      <div class="flex flex-col gap-3">
        <p class="max-w-[30ch] text-(--ink-secondary)">
          Scan the code, or choose Receive on the other device and type:
        </p>
        <p data-view="pairing-code" class="min-h-10 font-mono text-3xl tracking-wider">
          {{ code.spaced }}
        </p>
      </div>
    </div>
    <footer class="flex flex-wrap items-center justify-between gap-3">
      <p class="text-sm text-(--ink-secondary)" role="status">Waiting for the other device…</p>
      <UiButton data-action="save-backup" @click="downloadBackup">Save a backup file</UiButton>
    </footer>
  </div>

  <SyncStatus
    v-else-if="step === 'asking'"
    icon="lucide:smartphone"
    text="The other device is asking for a copy of your progress."
  >
    <UiButton data-action="refuse-send" button-class="mr-auto" @click="cancel"
      >Don’t send</UiButton
    >
    <UiButton data-action="confirm-send" variant="primary" @click="confirm">Send</UiButton>
  </SyncStatus>

  <SyncStatus v-else-if="step === 'sending'" icon="lucide:arrow-up" text="Sending…" />

  <SyncStatus
    v-else
    icon="lucide:check"
    text="Done. These devices now keep each other up to date."
  >
    <UiButton data-action="finish-sync" variant="primary" @click="emit('finished')"
      >Done</UiButton
    >
  </SyncStatus>
</template>
