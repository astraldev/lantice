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

import { useDictionary } from '~/composables/useDictionary'

const { lookup, isOpen, close } = useDictionary()

function onOpenChange(value: boolean) {
  if (!value) close()
}
</script>

<template>
  <DialogRoot :open="isOpen" @update:open="onOpenChange">
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 z-30 animate-appear bg-black/50" />
      <DialogContent
        v-if="lookup"
        class="fixed inset-x-2 bottom-2 z-40 flex max-h-[75svh] animate-appear flex-col gap-4 overflow-y-auto panel p-6 sm:inset-x-auto sm:inset-y-0 sm:left-1/2 sm:m-auto sm:h-fit sm:w-[28rem] sm:-translate-x-1/2"
      >
        <div class="flex items-start justify-between gap-4">
          <DialogTitle
            class="text-3xl font-semibold tracking-tight"
            dir="auto"
            :lang="lookup.language"
          >
            {{ lookup.word }}
          </DialogTitle>
          <DialogClose as-child>
            <UiButton variant="icon" aria-label="Close" button-class="-mt-1.5 -mr-3">
              <Icon name="lucide:x" class="size-6" aria-hidden="true" />
            </UiButton>
          </DialogClose>
        </div>
        <DialogDescription class="sr-only">Dictionary entry</DialogDescription>
        <DictionaryDefinition :word="lookup.word" :language="lookup.language" />
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
