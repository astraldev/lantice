<script setup lang="ts">
import { useFileDialog } from '@vueuse/core'
import { computed, onMounted, ref, useId } from 'vue'

import { useDeviceLink } from '~/composables/useDeviceLink'
import { useAccountStore } from '~/stores/profile/account'

type ReceiveStep = 'start' | 'waiting' | 'done'

const CODE_LENGTH = 8

export interface ReceivePanelProps {
  /** Code from a scanned link. Connects right away unless it is empty. */
  linkedCode: string
}

const emit = defineEmits<{
  finished: []
}>()

const props = defineProps<ReceivePanelProps>()

const codeId = useId()
const accountStore = useAccountStore()
const { errorText, run, cancel } = useDeviceLink()
const backupPicker = useFileDialog({ accept: 'application/json,.json', multiple: false })

const step = ref<ReceiveStep>('start')
const typedCode = ref(props.linkedCode)
const code = computed(() => typedCode.value.replace(/[^a-z0-9]/gi, '').toUpperCase())
const canConnect = computed(() => code.value.length === CODE_LENGTH)

async function connect() {
  if (!canConnect.value) {
    return
  }
  step.value = 'waiting'
  const isReceived = await run((link, signal) =>
    link.receive({ code: code.value, signal, onReceive: accountStore.importProfile }),
  )
  step.value = isReceived ? 'done' : 'start'
}

async function restoreBackup(files: FileList | null) {
  const file = files?.[0]
  if (!file) {
    return
  }
  try {
    await accountStore.importProfile(await file.text())
    step.value = 'done'
  } catch {
    errorText.value = 'This file is not a Practice Language backup.'
  }
}

function chooseBackup() {
  backupPicker.open()
}

function finish() {
  emit('finished')
}

backupPicker.onChange(restoreBackup)

onMounted(connect)
</script>

<template>
  <SyncStatus v-if="errorText" icon="lucide:unplug" :text="errorText">
    <UiButton variant="primary" @click="cancel">Try again</UiButton>
  </SyncStatus>

  <form
    v-else-if="step === 'start'"
    class="flex animate-appear flex-col gap-8"
    @submit.prevent="connect"
  >
    <div class="flex flex-col gap-3">
      <label :for="codeId" class="text-(--ink-secondary)">
        Choose Send on the other device, then type the code it shows
      </label>
      <input
        :id="codeId"
        v-model="typedCode"
        type="text"
        maxlength="9"
        autocomplete="off"
        autocapitalize="characters"
        spellcheck="false"
        class="field min-h-16 w-full px-4 font-mono text-3xl tracking-wider uppercase"
      />
    </div>
    <footer class="flex flex-wrap items-center justify-between gap-3">
      <UiButton @click="chooseBackup">Restore a backup file</UiButton>
      <UiButton variant="primary" type="submit" :disabled="!canConnect">Connect</UiButton>
    </footer>
  </form>

  <SyncStatus
    v-else-if="step === 'waiting'"
    icon="lucide:smartphone"
    text="Now choose Send on the other device."
  />

  <SyncStatus
    v-else
    icon="lucide:check"
    text="Done. Your progress is combined on this device."
  >
    <UiButton variant="primary" @click="finish">Done</UiButton>
  </SyncStatus>
</template>
