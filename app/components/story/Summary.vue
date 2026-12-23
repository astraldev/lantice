<script setup lang="ts">
import { computed } from 'vue'
import type { Story } from '~~/shared/types/corpus'

import type { TranslationSession } from '~/composables/useTranslationSession'
import { calculateAccuracyPercent, calculateWordsPerMinute } from '~/utils/practice/metrics'
import { formatElapsedDuration } from '~/utils/time'

export interface StorySummaryProps {
  /** Finished story. */
  story: Story
  /** Session the story was finished in. */
  session: TranslationSession
  /** Practice time without pauses. */
  activeDurationMs: number
  /** Route to the next story in this level, or an empty string after the last one. */
  nextStoryPath: string
}

const emit = defineEmits<{
  restarted: []
}>()

const props = defineProps<StorySummaryProps>()

const results = computed(() => {
  const activeDurationMs = props.activeDurationMs
  const wordsPerMinute = calculateWordsPerMinute({
    correctChars: props.session.correctChars,
    activeDurationMs,
  })
  return [
    {
      label: 'Words typed',
      value: String(props.story.wordCount - props.session.skippedKeys.length),
    },
    { label: 'Accuracy', value: `${calculateAccuracyPercent(props.session)}%` },
    { label: 'Words a minute', value: String(wordsPerMinute) },
    { label: 'Time', value: formatElapsedDuration(activeDurationMs) },
  ]
})
const skippedWords = computed(() =>
  props.session.skippedWords.map((item) => ({ ...item, language: props.story.language })),
)

function handleRestart() {
  emit('restarted')
}
</script>

<template>
  <section aria-label="Story summary" class="flex flex-col gap-5">
    <div class="overflow-hidden panel">
      <div class="grid items-center gap-6 p-6 pb-0 sm:p-9 sm:pb-0 md:grid-cols-[1.5fr_1fr]">
        <div class="flex flex-col items-start gap-6">
          <div class="flex flex-col gap-1">
            <h2 class="text-3xl font-semibold tracking-tight sm:text-4xl">Story finished</h2>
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
      <UiDither
        shape="wave"
        class="h-24 w-full dither-fade-mask text-(--accent-primary) opacity-45"
      />
    </div>

    <div v-if="skippedWords.length > 0" class="flex flex-col gap-5 panel p-6 sm:p-9">
      <h3 class="text-2xl font-semibold tracking-tight">Words to review</h3>
      <DictionarySkippedWordList :words="skippedWords" />
    </div>

    <StoryReview :story="story" :skipped-keys="session.skippedKeys" />
  </section>
</template>
