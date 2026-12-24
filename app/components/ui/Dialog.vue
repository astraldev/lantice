<script setup lang="ts">
import { cn } from 'cn'
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
} from 'reka-ui'
import { computed, useTemplateRef } from 'vue'

import { useAnimatedHeight } from '~/composables/useAnimatedHeight'
import { useCloseWatcher } from '~/composables/useCloseWatcher'

defineOptions({ inheritAttrs: false })

export interface DialogProps {
  /** Heading. */
  title: string
  /** What the dialog is for. */
  description: string
  /** Leave the description to screen readers. @default false */
  hidesDescription?: boolean
  /** Extra classes for the panel. @default '' */
  contentClass?: string
}

const isOpen = defineModel<boolean>('open', { default: false })

const props = withDefaults(defineProps<DialogProps>(), {
  hidesDescription: false,
  contentClass: '',
})

useAnimatedHeight(useTemplateRef('content'))
useCloseWatcher(isOpen)

const panelClass = computed(() =>
  cn(
    'fixed inset-0 z-40 m-auto h-fit max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md animate-appear overflow-y-auto panel',
    props.contentClass,
  ),
)
const descriptionClass = computed(() =>
  props.hidesDescription ? 'sr-only' : 'leading-relaxed text-(--ink-secondary)',
)
</script>

<template>
  <DialogRoot v-model:open="isOpen">
    <DialogTrigger v-if="$slots.trigger" as-child>
      <slot name="trigger" />
    </DialogTrigger>
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 z-30 animate-appear bg-black/60" />
      <DialogContent v-bind="$attrs" :class="panelClass">
        <div ref="content" class="relative flex flex-col gap-6 p-6 sm:p-8">
          <header class="flex flex-col items-start gap-2">
            <slot name="back" />
            <DialogTitle class="pr-12 text-2xl font-semibold tracking-tight">
              <bdi>{{ title }}</bdi>
            </DialogTitle>
            <DialogDescription :class="descriptionClass">{{ description }}</DialogDescription>
          </header>
          <slot />
          <DialogClose as-child>
            <UiButton
              data-action="close-dialog"
              variant="icon"
              aria-label="Close"
              button-class="absolute top-5 right-4 sm:top-7 sm:right-6"
            >
              <Icon name="lucide:x" class="size-5" aria-hidden="true" />
            </UiButton>
          </DialogClose>
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
