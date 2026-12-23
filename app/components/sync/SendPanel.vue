<script setup lang="ts">
import { useConfirmDialog } from '@vueuse/core'
import { renderSVG } from 'uqr'
import { computed, onMounted, ref } from 'vue'

import { useDeviceLink } from '~/composables/useDeviceLink'
import { useAccountStore } from '~/stores/profile/account'

type SendStep = 'waiting' | 'asking' | 'sending' | 'done'

// Leaves out 0, O, 1 and I, which are easy to misread. 32 characters keep the random pick even.
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const CODE_LENGTH = 8
const BACKUP_FILE_NAME = 'practice-language-backup.json'

const emit = defineEmits<{
  finished: []
}>()

const { origin } = useRequestURL()
const accountStore = useAccountStore()
const { errorText, run } = useDeviceLink()
const { reveal, confirm, cancel } = useConfirmDialog()

const step = ref<SendStep>('waiting')
const code = ref('')
const qrCode = computed(() => renderSVG(`${origin}/settings#sync=${code.value}`))
const spacedCode = computed(() => code.value.replace(/^.{4}/, '$& '))

function createCode(): string {
  const picks = crypto.getRandomValues(new Uint8Array(CODE_LENGTH))
  return Array.from(picks, (pick) => CODE_ALPHABET[pick % CODE_ALPHABET.length]).join('')
}

async function answerRequest(): Promise<string | null> {
  step.value = 'asking'
  const { isCanceled } = await reveal()
  if (isCanceled) {
    return null
  }
  step.value = 'sending'
  return accountStore.exportProfile()
}

async function start() {
  code.value = createCode()
  step.value = 'waiting'
  const isSent = await run((link, signal) =>
    link.share({ code: code.value, signal, onRequest: answerRequest }),
  )
  if (isSent) {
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

function finish() {
  emit('finished')
}

onMounted(start)
</script>

<template>
  <SyncStatus v-if="errorText" icon="lucide:unplug" :text="errorText">
    <UiButton button-class="mr-auto" @click="downloadBackup">Save a backup file</UiButton>
    <UiButton variant="primary" @click="start">Try again</UiButton>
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
        <p class="min-h-10 font-mono text-3xl tracking-wider">{{ spacedCode }}</p>
      </div>
    </div>
    <footer class="flex flex-wrap items-center justify-between gap-3">
      <p class="text-sm text-(--ink-secondary)" role="status">Waiting for the other device…</p>
      <UiButton @click="downloadBackup">Save a backup file</UiButton>
    </footer>
  </div>

  <SyncStatus
    v-else-if="step === 'asking'"
    icon="lucide:smartphone"
    text="The other device is asking for a copy of your progress."
  >
    <UiButton button-class="mr-auto" @click="cancel">Don’t send</UiButton>
    <UiButton variant="primary" @click="confirm">Send</UiButton>
  </SyncStatus>

  <SyncStatus v-else-if="step === 'sending'" icon="lucide:arrow-up" text="Sending…" />

  <SyncStatus v-else icon="lucide:check" text="Sent. Your progress is on both devices.">
    <UiButton variant="primary" @click="finish">Done</UiButton>
  </SyncStatus>
</template>
