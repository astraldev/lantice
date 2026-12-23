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
import { computed } from 'vue'

export interface PauseDialogProps {
  /** Controls visibility of the pause dialog. */
  open: boolean
  /** Require exact diacritics when typing. */
  strictAccents: boolean
  /** Display subtle word-length slots ahead of the caret. */
  showWordSlots: boolean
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

const colorMode = useColorMode()

const isDark = computed(() => colorMode.value === 'dark')
const themeToggleLabel = computed(() =>
  isDark.value ? 'Switch to light theme' : 'Switch to dark theme',
)

function toggleTheme() {
  colorMode.preference = isDark.value ? 'light' : 'dark'
}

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
}
</script>

<template>
  <DialogRoot :open="open" @update:open="onOpenChange">
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 bg-black/45 backdrop-blur-[2px]" />
      <DialogContent
        class="fixed top-1/2 left-1/2 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border border-(--border-subtle) bg-(--surface-page) p-6 text-(--ink-primary) shadow-xl focus:outline-none"
      >
        <div class="flex items-start justify-between gap-4">
          <div>
            <DialogTitle class="text-2xl font-medium tracking-tight">Paused</DialogTitle>
            <DialogDescription class="mt-1 text-base text-(--ink-secondary)">
              {{ storyTitle }}
            </DialogDescription>
          </div>
          <DialogClose
            class="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-(--ink-secondary) hover:text-(--ink-primary)"
            aria-label="Resume practice"
          >
            <Icon name="lucide:x" class="size-5" aria-hidden="true" />
          </DialogClose>
        </div>

        <div class="mt-6 flex flex-col gap-5 border-y border-(--border-subtle) py-5">
          <UiSwitch
            :model-value="showWordSlots"
            label="Word slots"
            description="Show proportional blanks for upcoming words"
            @update:model-value="onShowWordSlotsChange"
          />

          <UiSwitch
            :model-value="strictAccents"
            label="Strict accents"
            description="Require exact diacritics instead of base letters"
            @update:model-value="onStrictAccentsChange"
          />

          <div class="flex items-center justify-between gap-4">
            <div class="flex flex-col gap-0.5 text-base">
              <span class="text-(--ink-primary)">Theme</span>
              <span class="text-(--ink-secondary)"
                >Switch between light paper and dark ink</span
              >
            </div>
            <UiButton
              variant="icon"
              button-class="border border-(--border-subtle)"
              :aria-label="themeToggleLabel"
              @click="toggleTheme"
            >
              <Icon v-if="isDark" name="lucide:sun" class="size-5" aria-hidden="true" />
              <Icon v-else name="lucide:moon" class="size-5" aria-hidden="true" />
            </UiButton>
          </div>
        </div>

        <div class="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <DialogClose
            class="inline-flex min-h-11 items-center justify-center rounded-md bg-(--accent-primary) px-5 py-2.5 text-base font-semibold text-(--accent-ink)"
          >
            Resume
          </DialogClose>

          <div class="flex items-center gap-2">
            <UiButton variant="secondary" button-class="px-4" @click="handleRestart">
              <Icon name="lucide:rotate-ccw" class="size-4" aria-hidden="true" />
              <span>Restart</span>
            </UiButton>
            <UiButton variant="secondary" to="/" button-class="px-4 text-(--ink-secondary)">
              Exit
            </UiButton>
          </div>
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
