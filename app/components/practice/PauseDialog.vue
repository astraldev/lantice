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
</script>

<template>
  <UiDialog v-model:open="isOpen" title="Paused" :description="storyTitle">
    <DialogClose as-child>
      <UiButton data-action="keep-playing" variant="primary">Keep playing</UiButton>
    </DialogClose>
    <ProfilePreferenceList :has-accents="hasAccents" />
    <ProfileMoreSettings />
    <div class="grid grid-cols-2 gap-3">
      <UiButton data-action="start-over" @click="emit('restarted')">Start over</UiButton>
      <UiButton data-action="leave-paused-story" to="/practice">Leave story</UiButton>
    </div>
  </UiDialog>
</template>
