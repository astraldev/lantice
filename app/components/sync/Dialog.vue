<script setup lang="ts">
import { computed, onMounted, ref, shallowRef } from 'vue'

import { PairingCode } from '~/utils/sync/pairing-code'

type SyncView = 'choose' | 'send' | 'receive'

const TITLES: Record<SyncView, string> = {
  choose: 'Sync devices',
  send: 'Send progress',
  receive: 'Receive progress',
}

export interface SyncDialogProps {
  /** Text of the button that opens the dialog. */
  label: string
}

defineProps<SyncDialogProps>()

const route = useRoute()

const isOpen = shallowRef(false)
const view = ref<SyncView>('choose')
const linkedCode = ref('')

const title = computed(() => TITLES[view.value])

function reset() {
  view.value = 'choose'
  linkedCode.value = ''
}

// A scanned QR code opens this page with a pairing code in the URL.
onMounted(() => {
  const code = PairingCode.fromHash(route.hash)
  if (!code) {
    return
  }
  linkedCode.value = code.value
  view.value = 'receive'
  isOpen.value = true
})
</script>

<template>
  <UiDialog
    v-model:open="isOpen"
    :title="title"
    description="Move your progress to another device, or bring it in from one."
    hides-description
    content-class="max-w-2xl"
  >
    <template #trigger>
      <UiButton data-action="open-sync" @click="reset">
        <Icon name="lucide:refresh-cw" class="size-4" />
        <span>{{ label }}</span>
      </UiButton>
    </template>
    <template #back>
      <UiButton
        v-if="view !== 'choose'"
        data-action="sync-back"
        variant="ghost"
        button-class="-mt-2 -ml-3"
        @click="reset"
      >
        <Icon name="lucide:arrow-left" class="size-4" />
        <span>Back</span>
      </UiButton>
    </template>

    <div v-if="view === 'choose'" class="grid gap-4 sm:grid-cols-2">
      <UiChoiceCard data-action="send-progress" layout="stacked" @click="view = 'send'">
        <UiDisc><Icon name="lucide:arrow-up-from-line" class="size-7" /></UiDisc>
        <span class="flex flex-col gap-1">
          <span class="text-xl font-semibold tracking-tight">Send</span>
          <span class="text-balance text-(--ink-secondary)">
            Copy your progress to another device.
          </span>
        </span>
      </UiChoiceCard>
      <UiChoiceCard data-action="receive-progress" layout="stacked" @click="view = 'receive'">
        <UiDisc><Icon name="lucide:arrow-down-to-line" class="size-7" /></UiDisc>
        <span class="flex flex-col gap-1">
          <span class="text-xl font-semibold tracking-tight">Receive</span>
          <span class="text-balance text-(--ink-secondary)">
            Get progress from another device or a backup.
          </span>
        </span>
      </UiChoiceCard>
    </div>
    <SyncPanelSend v-else-if="view === 'send'" @finished="isOpen = false" />
    <SyncPanelReceive v-else :linked-code="linkedCode" @finished="isOpen = false" />
  </UiDialog>
</template>
