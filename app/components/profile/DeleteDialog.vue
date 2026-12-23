<script setup lang="ts">
import {
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogRoot,
  AlertDialogTitle,
  AlertDialogTrigger,
} from 'reka-ui'

const emit = defineEmits<{
  confirmed: []
}>()

function handleConfirm() {
  emit('confirmed')
}
</script>

<template>
  <AlertDialogRoot>
    <AlertDialogTrigger as-child>
      <UiButton variant="danger">Delete profile</UiButton>
    </AlertDialogTrigger>
    <AlertDialogPortal>
      <AlertDialogOverlay class="fixed inset-0 z-30 bg-black/50" />
      <AlertDialogContent
        class="fixed inset-0 z-40 m-auto flex h-fit w-[calc(100%-2rem)] max-w-md animate-appear flex-col gap-6 panel p-6 sm:p-8"
      >
        <div class="flex flex-col gap-2">
          <AlertDialogTitle class="text-2xl font-semibold tracking-tight">
            Delete your profile?
          </AlertDialogTitle>
          <AlertDialogDescription class="leading-relaxed text-(--ink-secondary)">
            Your story progress and skipped words are removed from this device. This cannot be
            undone.
          </AlertDialogDescription>
        </div>
        <div class="flex flex-wrap gap-3">
          <AlertDialogCancel as-child>
            <UiButton>Keep profile</UiButton>
          </AlertDialogCancel>
          <AlertDialogAction as-child @click="handleConfirm">
            <UiButton variant="danger">Delete profile</UiButton>
          </AlertDialogAction>
        </div>
      </AlertDialogContent>
    </AlertDialogPortal>
  </AlertDialogRoot>
</template>
