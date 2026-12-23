<script setup lang="ts">
import type { CefrLevel } from '~~/shared/types/corpus'

export interface HeaderProps {
  /** Active target language display label. */
  languageLabel: string
  /** Active CEFR proficiency band. */
  level: CefrLevel
  /** Formatted sentence progress ratio, such as `1 / 4`. */
  sentenceProgressLabel: string
  /** Formatted active elapsed duration, such as `0:42`. */
  formattedDuration: string
  /** Show the profile shortcut when a local account exists. */
  showProfileLink: boolean
}

const emit = defineEmits<{
  paused: []
}>()

defineProps<HeaderProps>()

function handlePause() {
  emit('paused')
}
</script>

<template>
  <header>
    <div
      class="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 px-4 py-4 sm:px-6"
    >
      <div class="flex items-center gap-2">
        <UiButton variant="icon" to="/" aria-label="Back to home">
          <Icon name="lucide:arrow-left" class="size-5" aria-hidden="true" />
        </UiButton>
        <span class="text-base text-(--ink-secondary)">{{ languageLabel }} · {{ level }}</span>
      </div>

      <div class="flex items-center gap-3">
        <span class="w-14 text-right text-base text-(--ink-muted) tabular-nums">
          {{ sentenceProgressLabel }}
        </span>
        <span class="w-14 text-right text-base text-(--ink-muted) tabular-nums">
          {{ formattedDuration }}
        </span>
        <UiButton v-if="showProfileLink" variant="icon" to="/profile" aria-label="My profile">
          <Icon name="lucide:user" class="size-5" aria-hidden="true" />
        </UiButton>
        <UiButton variant="icon" aria-label="Pause practice" @click="handlePause">
          <Icon name="lucide:pause" class="size-5" aria-hidden="true" />
        </UiButton>
      </div>
    </div>
  </header>
</template>
