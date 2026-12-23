<script setup lang="ts">
import { renderSVG } from 'uqr'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { SYNC_LIMITS } from '~~/shared/utils/syncProtocol'
import type { SyncMessage } from '~~/shared/utils/syncProtocol'

import { useProfileSnapshot } from '~/composables/useProfileSnapshot'
import { useSyncRoom } from '~/composables/useSyncRoom'
import { createKeyPair, deriveSharedKey, exportPublicKey, sealText } from '~/utils/syncCipher'

type SendStep = 'waiting' | 'asking' | 'sending' | 'done'

// Leaves out 0, O, 1 and I, which are easy to misread. 32 characters keep the random pick even.
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const BACKUP_FILE_NAME = 'practice-language-backup.json'
const SECRET_SIZE_BYTES = 32

const emit = defineEmits<{
  finished: []
}>()

const origin = useRequestURL().origin
const { readSnapshot } = useProfileSnapshot()
const { errorText, join, leave, fail, send } = useSyncRoom({ role: 'host', onMessage })

const step = ref<SendStep>('waiting')
const code = ref('')
const secret = ref('')

let receiverKey = ''
let hasSecret = false

const qrCode = computed(() =>
  renderSVG(`${origin}/profile?code=${code.value}#secret=${encodeURIComponent(secret.value)}`),
)

function onMessage(message: SyncMessage) {
  if (message.type === 'transfer:request') {
    receiverKey = message.publicKey
    hasSecret = message.hasSecret
    step.value = 'asking'
  }
  if (message.type === 'peer:left' && step.value !== 'done') {
    fail('The other device left. Try again for a new code.')
  }
  if (message.type === 'transfer:ack') {
    if (!message.ok) {
      fail('The other device could not save your progress.')
      return
    }
    step.value = 'done'
    leave()
  }
}

function showCode() {
  const picks = crypto.getRandomValues(new Uint8Array(SYNC_LIMITS.codeLength))
  code.value = Array.from(picks, (pick) => CODE_ALPHABET[pick % CODE_ALPHABET.length]).join('')
  const bytes = crypto.getRandomValues(new Uint8Array(SECRET_SIZE_BYTES))
  secret.value = btoa(String.fromCharCode(...bytes))
  step.value = 'waiting'
  join(code.value)
}

async function approve() {
  step.value = 'sending'
  const snapshot = await readSnapshot()
  if (!snapshot) return
  const keyPair = await createKeyPair()
  const key = await deriveSharedKey({
    keyPair,
    peerPublicKey: receiverKey,
    secret: hasSecret ? secret.value : '',
  })
  const sealed = await sealText({ text: JSON.stringify(snapshot), key })
  const size = SYNC_LIMITS.chunkSizeChars
  const total = Math.ceil(sealed.length / size)
  send({ type: 'transfer:start', publicKey: await exportPublicKey(keyPair), total })
  for (let seq = 0; seq < total; seq += 1) {
    const payload = sealed.slice(seq * size, (seq + 1) * size)
    send({ type: 'transfer:chunk', seq, payload })
  }
}

function decline() {
  send({ type: 'transfer:decline' })
  leave()
  emit('finished')
}

async function downloadBackup() {
  const snapshot = await readSnapshot()
  if (!snapshot) return
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(snapshot)], { type: 'application/json' }),
  )
  const link = document.createElement('a')
  link.href = url
  link.download = BACKUP_FILE_NAME
  link.click()
  URL.revokeObjectURL(url)
}

function finish() {
  emit('finished')
}

onMounted(showCode)
onBeforeUnmount(leave)
</script>

<template>
  <div class="flex flex-1 flex-col gap-6">
    <template v-if="errorText">
      <SyncStatusMessage icon="lucide:unplug" :text="errorText" />
      <footer class="flex flex-wrap items-center justify-between gap-3">
        <UiButton @click="downloadBackup">Save a backup file</UiButton>
        <UiButton variant="primary" @click="showCode">Try again</UiButton>
      </footer>
    </template>

    <template v-else-if="step === 'waiting'">
      <div class="flex flex-1 items-center justify-center gap-10 max-sm:flex-col max-sm:gap-6">
        <div
          class="size-40 shrink-0 overflow-hidden rounded-xl"
          aria-hidden="true"
          v-html="qrCode"
        />
        <div class="flex flex-col gap-3 max-sm:items-center max-sm:text-center">
          <p class="max-w-[30ch] text-(--ink-secondary)">
            Scan the code, or choose Receive on the other device and type:
          </p>
          <p class="min-h-10 font-mono text-4xl tracking-widest">{{ code }}</p>
        </div>
      </div>
      <footer class="flex flex-wrap items-center justify-between gap-3">
        <p class="text-sm text-(--ink-secondary)" role="status">
          Waiting for the other device…
        </p>
        <UiButton @click="downloadBackup">Save a backup file</UiButton>
      </footer>
    </template>

    <template v-else-if="step === 'asking'">
      <SyncStatusMessage
        icon="lucide:smartphone"
        text="The other device is asking for a copy of your progress."
      />
      <footer class="flex flex-wrap items-center justify-between gap-3">
        <UiButton @click="decline">Don’t send</UiButton>
        <UiButton variant="primary" @click="approve">Send</UiButton>
      </footer>
    </template>

    <SyncStatusMessage v-else-if="step === 'sending'" icon="lucide:arrow-up" text="Sending…" />

    <template v-else>
      <SyncStatusMessage icon="lucide:check" text="Sent. Your progress is on both devices." />
      <footer class="flex justify-end">
        <UiButton variant="primary" @click="finish">Done</UiButton>
      </footer>
    </template>
  </div>
</template>
