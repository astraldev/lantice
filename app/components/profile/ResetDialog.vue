<script setup lang="ts">
import { DialogClose } from 'reka-ui'

const emit = defineEmits<{
  confirmed: []
}>()
</script>

<template>
  <UiDialog
    role="alertdialog"
    title="Reset your progress?"
    description="Your progress and skipped words will be removed from this device and the devices synced to it. Your name and preferences stay. You can't undo this."
  >
    <template #trigger>
      <UiButton data-action="reset-progress">Reset progress</UiButton>
    </template>
    <div class="flex flex-wrap gap-3">
      <DialogClose as-child>
        <UiButton data-action="keep-progress">Keep progress</UiButton>
      </DialogClose>
      <DialogClose as-child @click="emit('confirmed')">
        <UiButton data-action="confirm-reset" variant="danger">Reset progress</UiButton>
      </DialogClose>
    </div>
  </UiDialog>
</template>
