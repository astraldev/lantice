<script setup lang="ts">
import { computed } from 'vue'
import type { Story } from '~~/shared/types/corpus'
import { formatWordKey } from '~~/shared/utils/wordKey'

import type { SkippedWordDisplayItem } from '~/components/SkippedWordList.vue'
import type { SkippedWordRecord } from '~/composables/useTranslationSession'

export interface StorySummaryProps {
  /** Completed story metadata and aligned sentences. */
  story: Story
  /** Formatted active practice duration. */
  formattedDuration: string
  /** Computed words per minute. */
  wordsPerMinute: number
  /** Character typing accuracy percentage. */
  accuracyPercent: number
  /** Words skipped during the session. */
  skippedRecords: SkippedWordRecord[]
}

const emit = defineEmits<{
  restarted: []
}>()

const props = defineProps<StorySummaryProps>()

const skippedItems = computed<SkippedWordDisplayItem[]>(() =>
  props.skippedRecords.map((record) => ({
    key: formatWordKey(record.sentenceIndex, record.wordIndex),
    word: record.word,
    gloss: record.gloss,
    sourceSentence: record.sourceSentence,
  })),
)

function handleRestart() {
  emit('restarted')
}
</script>

<template>
  <section
    aria-label="Story summary"
    class="flex flex-col gap-6 rounded-xl border border-(--border-subtle) bg-(--surface-elevated) p-6 sm:p-8"
  >
    <div>
      <p class="text-base text-(--ink-secondary)">
        {{ story.languageLabel }} · {{ story.level }}
      </p>
      <h2 class="mt-1 text-3xl font-medium tracking-tight">{{ story.title }}</h2>
    </div>

    <dl class="grid grid-cols-2 gap-4 sm:grid-cols-4">
      <div class="rounded-lg border border-(--border-subtle) bg-(--surface-page) p-4">
        <dt class="text-base text-(--ink-secondary)">Time</dt>
        <dd class="mt-1 text-xl font-medium tabular-nums">{{ formattedDuration }}</dd>
      </div>
      <div class="rounded-lg border border-(--border-subtle) bg-(--surface-page) p-4">
        <dt class="text-base text-(--ink-secondary)">Speed</dt>
        <dd class="mt-1 text-xl font-medium tabular-nums">{{ wordsPerMinute }} wpm</dd>
      </div>
      <div class="rounded-lg border border-(--border-subtle) bg-(--surface-page) p-4">
        <dt class="text-base text-(--ink-secondary)">Accuracy</dt>
        <dd class="mt-1 text-xl font-medium tabular-nums">{{ accuracyPercent }}%</dd>
      </div>
      <div class="rounded-lg border border-(--border-subtle) bg-(--surface-page) p-4">
        <dt class="text-base text-(--ink-secondary)">Skipped</dt>
        <dd class="mt-1 text-xl font-medium tabular-nums">{{ skippedRecords.length }}</dd>
      </div>
    </dl>

    <div v-if="skippedItems.length > 0" class="flex flex-col gap-2.5">
      <h3 class="text-lg font-medium text-(--ink-primary)">Skipped words to review</h3>
      <SkippedWordList :items="skippedItems" />
    </div>

    <div class="flex flex-wrap items-center gap-3">
      <UiButton variant="primary" @click="handleRestart">
        <Icon name="lucide:rotate-ccw" class="size-4" aria-hidden="true" />
        <span>Practice again</span>
      </UiButton>
      <UiButton variant="secondary" to="/languages">See languages</UiButton>
    </div>
  </section>
</template>
