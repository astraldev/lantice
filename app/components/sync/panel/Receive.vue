<script setup lang="ts">
import { useFileDialog } from '@vueuse/core'
import { computed, onMounted, ref, useId } from 'vue'

import { useDeviceLink } from '~/composables/sync/useDeviceLink'
import { usePairedDevicesStore } from '~/stores/profile/paired-devices'
import { useProfileStore } from '~/stores/profile/profile'
import { PairingCode } from '~/utils/sync/pairing-code'

type ReceiveStep = 'start' | 'waiting' | 'done'

export interface ReceivePanelProps {
  /** Pairing code from a scanned link. The panel connects at once if there is one. */
  linkedCode: string
}

const emit = defineEmits<{
  finished: []
}>()

const props = defineProps<ReceivePanelProps>()

const codeId = useId()
const profileStore = useProfileStore()
const pairedDevices = usePairedDevicesStore()
const { errorText, run, cancel } = useDeviceLink()
const backupPicker = useFileDialog({ accept: 'application/json,.json', multiple: false })

const doneText = ref('Done. These devices now keep each other up to date.')
const step = ref<ReceiveStep>('start')
const typedCode = ref(props.linkedCode)
const code = computed(() => PairingCode.parse(typedCode.value))

async function connect() {
  const pairingCode = code.value?.value
  if (!pairingCode) {
    return
  }
  step.value = 'waiting'
  const isReceived = await run((link, signal) =>
    link.receive({ code: pairingCode, signal, onReceive: pairedDevices.acceptProfile }),
  )
  step.value = isReceived ? 'done' : 'start'
}

async function restoreBackup(files: FileList | null) {
  const file = files?.[0]
  if (!file) {
    return
  }
  try {
    await profileStore.importProfile(await file.text())
    doneText.value = 'Done. The backup is combined with your progress here.'
    step.value = 'done'
  } catch {
    errorText.value = 'This file is not a Lantice backup.'
  }
}

backupPicker.onChange(restoreBackup)

onMounted(connect)
</script>

<template>
  <SyncStatus v-if="errorText" icon="lucide:unplug" :text="errorText">
    <UiButton data-action="retry-sync" variant="primary" @click="cancel">Try again</UiButton>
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
        data-action="type-pairing-code"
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
      <UiButton data-action="restore-backup" @click="backupPicker.open()"
        >Restore a backup file</UiButton
      >
      <UiButton data-action="connect" variant="primary" type="submit" :disabled="!code"
        >Connect</UiButton
      >
    </footer>
  </form>

  <SyncStatus
    v-else-if="step === 'waiting'"
    icon="lucide:smartphone"
    text="Now choose Send on the other device."
  />

  <SyncStatus v-else icon="lucide:check" :text="doneText">
    <UiButton data-action="finish-sync" variant="primary" @click="emit('finished')"
      >Done</UiButton
    >
  </SyncStatus>
</template>
