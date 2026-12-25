<script setup lang="ts">
import { DialogClose } from 'reka-ui'
import { shallowRef } from 'vue'

export interface ConfirmDialogProps {
  /** Question to answer. */
  title: string
  /** What is removed, and that it cannot be undone. */
  description: string
  /** Text of the button that changes nothing. */
  keepLabel: string
  /** Text of the button that goes ahead. */
  confirmLabel: string
  /** What the person confirms. The dialog closes when it is done. */
  confirm: () => Promise<void>
}

const props = defineProps<ConfirmDialogProps>()

const isOpen = shallowRef(false)

async function goAhead() {
  await props.confirm()
  isOpen.value = false
}
</script>

<template>
  <UiDialog v-model:open="isOpen" role="alertdialog" :title="title" :description="description">
    <template #trigger>
      <slot />
    </template>
    <div class="flex flex-wrap gap-3">
      <DialogClose as-child>
        <UiButton data-action="keep">{{ keepLabel }}</UiButton>
      </DialogClose>
      <UiButton data-action="confirm" variant="danger" @click="goAhead">{{
        confirmLabel
      }}</UiButton>
    </div>
  </UiDialog>
</template>
