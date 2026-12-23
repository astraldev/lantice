<script setup lang="ts">
import { DialogClose } from 'reka-ui'

export interface PauseDialogProps {
  /** Title of the paused story. */
  storyTitle: string
  /** False for languages without special characters. */
  hasAccents: boolean
}

const isOpen = defineModel<boolean>('open', { required: true })

const emit = defineEmits<{
  restarted: []
}>()

defineProps<PauseDialogProps>()

function restart() {
  emit('restarted')
}
</script>

<template>
  <UiDialog v-model:open="isOpen" title="Paused" :description="storyTitle">
    <DialogClose as-child>
      <UiButton variant="primary">Keep playing</UiButton>
    </DialogClose>
    <SettingsPreferenceList :has-accents="hasAccents" />
    <div class="grid grid-cols-2 gap-3">
      <UiButton @click="restart">Start over</UiButton>
      <UiButton to="/practice">Leave story</UiButton>
    </div>
  </UiDialog>
</template>
