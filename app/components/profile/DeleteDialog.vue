<script setup lang="ts">
import { DialogClose } from 'reka-ui'

const emit = defineEmits<{
  confirmed: []
}>()
</script>

<template>
  <UiDialog
    role="alertdialog"
    title="Delete your profile?"
    description="Your name, progress and skipped words will be removed from this device. You can't undo this."
  >
    <template #trigger>
      <UiButton data-action="delete-profile" variant="danger">Delete profile</UiButton>
    </template>
    <div class="flex flex-wrap gap-3">
      <DialogClose as-child>
        <UiButton data-action="keep-profile">Keep profile</UiButton>
      </DialogClose>
      <DialogClose as-child @click="emit('confirmed')">
        <UiButton data-action="confirm-delete" variant="danger">Delete profile</UiButton>
      </DialogClose>
    </div>
  </UiDialog>
</template>
