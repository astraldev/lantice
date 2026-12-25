<script setup lang="ts">
import { DialogClose } from 'reka-ui'

export interface ConfirmDialogProps {
  /** Question to answer. */
  title: string
  /** What is removed, and that it cannot be undone. */
  description: string
  /** Text of the button that changes nothing. */
  keepLabel: string
  /** Text of the button that goes ahead. */
  confirmLabel: string
}

const emit = defineEmits<{
  confirmed: []
}>()

defineProps<ConfirmDialogProps>()
</script>

<template>
  <UiDialog role="alertdialog" :title="title" :description="description">
    <template #trigger>
      <slot />
    </template>
    <div class="flex flex-wrap gap-3">
      <DialogClose as-child>
        <UiButton data-action="keep">{{ keepLabel }}</UiButton>
      </DialogClose>
      <DialogClose as-child @click="emit('confirmed')">
        <UiButton data-action="confirm" variant="danger">{{ confirmLabel }}</UiButton>
      </DialogClose>
    </div>
  </UiDialog>
</template>
