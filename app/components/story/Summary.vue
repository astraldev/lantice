<script setup lang="ts">
import { computed } from 'vue'
import type { Story } from '~~/shared/types/corpus'
import { formatWordKey } from '~~/shared/utils/wordKey'

import type { SkippedWordDisplayItem } from '~/components/dictionary/SkippedWordList.vue'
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
  /** Skipped word keys in `${sentenceIndex}:${wordIndex}` format. */
  skippedKeys: string[]
  /** Words skipped during the session. */
  skippedRecords: SkippedWordRecord[]
  /** Route to the next story in this level, or an empty string after the last one. */
  nextStoryPath: string
}

const emit = defineEmits<{
  restarted: []
}>()

const props = defineProps<StorySummaryProps>()

const typedWordCount = computed(() => {
  const total = props.story.sentences.reduce((sum, item) => sum + item.tokens.length, 0)
  return total - props.skippedRecords.length
})
const results = computed(() => [
  { label: 'Words typed', value: String(typedWordCount.value) },
  { label: 'Accuracy', value: `${props.accuracyPercent}%` },
  { label: 'Words a minute', value: String(props.wordsPerMinute) },
  { label: 'Time', value: props.formattedDuration },
])
const skippedItems = computed<SkippedWordDisplayItem[]>(() =>
  props.skippedRecords.map((record) => ({
    key: formatWordKey(record.sentenceIndex, record.wordIndex),
    word: record.word,
    gloss: record.gloss,
    sourceSentence: record.sourceSentence,
    language: props.story.language,
  })),
)

function handleRestart() {
  emit('restarted')
}
</script>

<template>
  <section aria-label="Story summary" class="flex flex-col gap-5">
    <div class="grid items-center gap-6 panel p-6 sm:p-9 md:grid-cols-[1.5fr_1fr]">
      <div class="flex flex-col items-start gap-6">
        <div class="flex flex-col gap-1">
          <h2 class="text-3xl font-semibold tracking-tight sm:text-5xl">Story finished</h2>
          <p class="text-lg text-(--ink-secondary)" dir="auto">
            {{ story.title }}
          </p>
        </div>

        <dl class="grid grid-cols-2 gap-x-8 gap-y-4 sm:flex sm:gap-x-9">
          <div v-for="item in results" :key="item.label" class="flex flex-col-reverse">
            <dt class="text-(--ink-secondary)">{{ item.label }}</dt>
            <dd class="text-3xl font-semibold tabular-nums">{{ item.value }}</dd>
          </div>
        </dl>

        <div class="flex flex-wrap gap-3">
          <UiButton v-if="nextStoryPath" variant="primary" :to="nextStoryPath">
            Next story
          </UiButton>
          <UiButton v-else variant="primary" to="/languages">Pick a new level</UiButton>
          <UiButton @click="handleRestart">Play again</UiButton>
          <UiButton to="/practice">All stories</UiButton>
        </div>
      </div>
      <UiIllustration
        light-src="/illustrations/reading-light.svg"
        dark-src="/illustrations/reading-dark.svg"
        alt=""
        figure-class="max-md:hidden"
      />
    </div>

    <div v-if="skippedItems.length > 0" class="flex flex-col gap-5 panel p-6 sm:p-9">
      <h3 class="text-2xl font-semibold tracking-tight">Words to review</h3>
      <DictionarySkippedWordList :items="skippedItems" />
    </div>

    <StoryReview :story="story" :skipped-keys="skippedKeys" />
  </section>
</template>
