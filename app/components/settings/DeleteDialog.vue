<script setup lang="ts">
import { DialogClose } from 'reka-ui'

const emit = defineEmits<{
  confirmed: []
}>()

function handleConfirm() {
  emit('confirmed')
}
</script>

<template>
  <UiDialog
    role="alertdialog"
    title="Delete your profile?"
    description="Your story progress and skipped words are removed from this device. This cannot be undone."
  >
    <template #trigger>
      <UiButton variant="danger">Delete profile</UiButton>
    </template>
    <div class="flex flex-wrap gap-3">
      <DialogClose as-child>
        <UiButton>Keep profile</UiButton>
      </DialogClose>
      <DialogClose as-child @click="handleConfirm">
        <UiButton variant="danger">Delete profile</UiButton>
      </DialogClose>
    </div>
  </UiDialog>
</template>
