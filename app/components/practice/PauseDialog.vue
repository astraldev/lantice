<script setup lang="ts">
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from 'reka-ui'

export interface PauseDialogProps {
  /** Controls visibility of the pause dialog. */
  open: boolean
  /** Require exact diacritics when typing. */
  strictAccents: boolean
  /** Display subtle word-length slots ahead of the caret. */
  showWordSlots: boolean
  /** False for languages without special characters. */
  hasAccents: boolean
  /** Active story title shown in the dialog subtitle. */
  storyTitle: string
}

const emit = defineEmits<{
  'update:open': [value: boolean]
  'update:strictAccents': [value: boolean]
  'update:showWordSlots': [value: boolean]
  restarted: []
}>()

defineProps<PauseDialogProps>()

function onOpenChange(value: boolean) {
  emit('update:open', value)
}

function onStrictAccentsChange(value: boolean) {
  emit('update:strictAccents', value)
}

function onShowWordSlotsChange(value: boolean) {
  emit('update:showWordSlots', value)
}

function handleRestart() {
  emit('restarted')
  emit('update:open', false)
}
</script>

<template>
  <DialogRoot :open="open" @update:open="onOpenChange">
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 z-30 bg-black/50" />
      <DialogContent
        class="fixed inset-0 z-40 m-auto flex h-fit max-h-[calc(100svh-2rem)] w-[calc(100%-2rem)] max-w-md animate-appear flex-col gap-6 overflow-y-auto panel p-6 sm:p-8"
      >
        <div>
          <DialogTitle class="text-3xl font-semibold tracking-tight">Paused</DialogTitle>
          <DialogDescription class="text-(--ink-secondary)">
            {{ storyTitle }}
          </DialogDescription>
        </div>

        <DialogClose as-child>
          <UiButton variant="primary" button-class="w-full">Keep playing</UiButton>
        </DialogClose>

        <div class="flex flex-col gap-5">
          <UiSwitch
            :model-value="showWordSlots"
            label="Word lengths"
            description="Show how long each word is"
            @update:model-value="onShowWordSlotsChange"
          />
          <UiSwitch
            v-if="hasAccents"
            :model-value="strictAccents"
            label="Exact accents"
            description="Typing e for é counts as a mistake"
            @update:model-value="onStrictAccentsChange"
          />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <UiButton @click="handleRestart">Start over</UiButton>
          <UiButton to="/practice">Leave story</UiButton>
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
