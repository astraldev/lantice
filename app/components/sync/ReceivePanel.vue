<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useId, useTemplateRef } from 'vue'
import { SYNC_LIMITS } from '~~/shared/utils/syncProtocol'
import type { SyncMessage } from '~~/shared/utils/syncProtocol'

import { useProfileSnapshot } from '~/composables/useProfileSnapshot'
import { useSyncRoom } from '~/composables/useSyncRoom'
import { parseSnapshot } from '~/utils/snapshot'
import { createKeyPair, deriveSharedKey, exportPublicKey, openText } from '~/utils/syncCipher'

type ReceiveStep = 'start' | 'waiting' | 'saving' | 'done'

const emit = defineEmits<{
  finished: []
}>()

const route = useRoute()
const codeId = useId()
const { mergeIntoDevice } = useProfileSnapshot()
const { errorText, join, leave, fail, send } = useSyncRoom({ role: 'guest', onMessage })

const fileInputRef = useTemplateRef<HTMLInputElement>('fileInput')
const step = ref<ReceiveStep>('start')
const code = ref(typeof route.query.code === 'string' ? route.query.code : '')

let secret = ''
let keyPair: CryptoKeyPair | null = null
let senderKey = ''
let chunkTotal = 0
let chunks: string[] = []

const normalizedCode = computed(() => code.value.trim().toUpperCase())
const canConnect = computed(() => normalizedCode.value.length === SYNC_LIMITS.codeLength)

function onMessage(message: SyncMessage) {
  if (message.type === 'peer:connected') void request()
  if (message.type === 'transfer:start') {
    senderKey = message.publicKey
    chunkTotal = message.total
  }
  if (message.type === 'transfer:decline') stop('The other device chose not to send.')
  if (message.type === 'peer:left' && step.value === 'waiting') {
    stop('The other device left before sending.')
  }
  if (message.type === 'transfer:chunk') {
    chunks[message.seq] = message.payload
    if (Object.keys(chunks).length === chunkTotal) void save()
  }
}

function stop(text: string) {
  step.value = 'start'
  fail(text)
}

function connect() {
  if (!canConnect.value) return
  chunks = []
  step.value = 'waiting'
  join(normalizedCode.value)
}

async function request() {
  keyPair = await createKeyPair()
  send({
    type: 'transfer:request',
    publicKey: await exportPublicKey(keyPair),
    hasSecret: Boolean(secret),
  })
}

async function save() {
  if (!keyPair) return
  step.value = 'saving'
  try {
    const key = await deriveSharedKey({ keyPair, peerPublicKey: senderKey, secret })
    await mergeIntoDevice(parseSnapshot(await openText({ text: chunks.join(''), key })))
    send({ type: 'transfer:ack', ok: true })
    step.value = 'done'
    leave()
  } catch {
    send({ type: 'transfer:ack', ok: false })
    stop('The progress that arrived could not be read. Try again.')
  }
}

function retry() {
  errorText.value = ''
  step.value = 'start'
}

function chooseFile() {
  fileInputRef.value?.click()
}

async function restoreBackup(event: Event) {
  const input = event.target
  if (!(input instanceof HTMLInputElement)) return
  const file = input.files?.[0]
  if (!file) return
  try {
    await mergeIntoDevice(parseSnapshot(await file.text()))
    step.value = 'done'
  } catch {
    errorText.value = 'This file is not a Practice Language backup.'
  }
}

function finish() {
  emit('finished')
}

onMounted(() => {
  secret = new URLSearchParams(window.location.hash.slice(1)).get('secret') ?? ''
  if (secret) connect()
})

onBeforeUnmount(leave)
</script>

<template>
  <div class="flex flex-1 flex-col gap-6">
    <template v-if="errorText">
      <SyncStatusMessage icon="lucide:unplug" :text="errorText" />
      <footer class="flex justify-end">
        <UiButton variant="primary" @click="retry">Try again</UiButton>
      </footer>
    </template>

    <form
      v-else-if="step === 'start'"
      class="flex flex-1 flex-col gap-6"
      @submit.prevent="connect"
    >
      <div class="flex flex-1 flex-col items-center justify-center gap-4 text-center">
        <label :for="codeId" class="max-w-[34ch] text-(--ink-secondary)">
          Choose Send on the other device, then type the code it shows
        </label>
        <input
          :id="codeId"
          v-model="code"
          type="text"
          :maxlength="SYNC_LIMITS.codeLength"
          autocomplete="off"
          autocapitalize="characters"
          spellcheck="false"
          class="field min-h-16 w-full max-w-72 px-4 text-center font-mono text-3xl tracking-widest uppercase"
        />
      </div>
      <footer class="flex flex-wrap items-center justify-between gap-3">
        <UiButton @click="chooseFile">Restore a backup file</UiButton>
        <UiButton variant="primary" type="submit" :disabled="!canConnect">Connect</UiButton>
      </footer>
      <input
        ref="fileInput"
        type="file"
        accept="application/json,.json"
        class="hidden"
        aria-label="Backup file"
        @change="restoreBackup"
      />
    </form>

    <SyncStatusMessage
      v-else-if="step === 'waiting'"
      icon="lucide:smartphone"
      text="Now choose Send on the other device."
    />
    <SyncStatusMessage v-else-if="step === 'saving'" icon="lucide:arrow-down" text="Saving…" />

    <template v-else>
      <SyncStatusMessage
        icon="lucide:check"
        text="Done. Your progress is combined on this device."
      />
      <footer class="flex justify-end">
        <UiButton variant="primary" @click="finish">Done</UiButton>
      </footer>
    </template>
  </div>
</template>
