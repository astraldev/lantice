<script setup lang="ts">
import { millisecondsInSecond, secondsInMinute } from 'date-fns/constants'
import { computed, onMounted, useTemplateRef } from 'vue'
import type { Story } from '~~/shared/types/corpus'

import type { Stat } from '~/components/ui/StatList.vue'
import { useConfetti } from '~/composables/useConfetti'
import type { TranslationSession } from '~/composables/useTranslationSession'
import { usePracticeHistoryStore } from '~/stores/practice/practice-history'
import { calculateAccuracyPercent, calculateWordsPerMinute } from '~/utils/practice/metrics'

export interface StorySummaryProps {
  /** Finished story. */
  story: Story
  /** Session the story was finished in. */
  session: TranslationSession
  /** Practice time without pauses. */
  activeDurationMs: number
  /** Language of the story in English. */
  languageName: string
  /** Language and level, such as `French A1`. */
  levelLabel: string
  /** Every story of the level is finished. */
  isLevelFinished: boolean
  /** Route to the next story in this level, or an empty string after the last one. */
  nextStoryPath: string
}

const emit = defineEmits<{
  restarted: []
}>()

const props = defineProps<StorySummaryProps>()

const historyStore = usePracticeHistoryStore()

const heroRef = useTemplateRef<HTMLElement>('hero')
const { celebrate } = useConfetti(heroRef)

const praise = computed(() =>
  props.isLevelFinished ? `You finished ${props.levelLabel}!` : 'You did it!',
)
const milestone = computed(() => {
  // The finished story may still be on its way into the history.
  const count = new Set([...historyStore.finishedIds, props.story.id]).size
  return count === 1 ? 'That’s your first story.' : `That’s ${count} stories now.`
})
const stats = computed<Stat[]>(() => {
  const { activeDurationMs, session, story } = props
  const wordCount = story.wordCount - session.skippedKeys.length
  const seconds = Math.floor(activeDurationMs / millisecondsInSecond)
  const measures = [
    { label: 'Words typed', parts: [{ value: wordCount, suffix: '' }] },
    { label: 'Accuracy', parts: [{ value: calculateAccuracyPercent(session), suffix: '%' }] },
    {
      label: 'Words a minute',
      parts: [{ value: calculateWordsPerMinute({ wordCount, activeDurationMs }), suffix: '' }],
    },
    {
      label: 'Time',
      parts: [
        { value: Math.floor(seconds / secondsInMinute), suffix: ' min' },
        { value: seconds % secondsInMinute, suffix: ' s' },
      ],
    },
  ]
  // A zero says nothing good, so it is left out.
  return measures
    .map((stat) => ({ ...stat, parts: stat.parts.filter((part) => part.value > 0) }))
    .filter((stat) => stat.parts.length > 0)
})
const skippedWords = computed(() =>
  props.session.skippedWords.map((item) => ({ ...item, language: props.story.language })),
)

function handleRestart() {
  emit('restarted')
}

onMounted(() => {
  void celebrate({ particleCount: 140, spread: 100, startVelocity: 38 })
})
</script>

<template>
  <section aria-label="Story summary" class="flex flex-col gap-10">
    <div class="flex flex-col">
      <div ref="hero" class="grid items-center gap-6 md:grid-cols-[1.5fr_1fr]">
        <div class="flex flex-col items-start gap-6">
          <div class="flex flex-col gap-2">
            <h2 class="text-4xl font-semibold tracking-tight sm:text-5xl">{{ praise }}</h2>
            <p class="text-lg text-(--ink-secondary)">
              You rewrote
              <bdi class="font-medium text-(--ink-primary)">{{ story.title }}</bdi> in
              {{ languageName }}. {{ milestone }}
            </p>
          </div>

          <UiStatList :stats="stats" is-ready class="grid-cols-2 gap-x-8 sm:flex sm:gap-x-9" />

          <div class="flex flex-wrap gap-3">
            <UiButton v-if="nextStoryPath" variant="primary" :to="nextStoryPath">
              Next story
            </UiButton>
            <UiButton v-else variant="primary" to="/languages">Pick a new level</UiButton>
            <UiButton @click="handleRestart">Play again</UiButton>
            <UiButton to="/practice">All stories</UiButton>
          </div>
        </div>
        <UiIllustration name="reading" alt="" figure-class="max-md:hidden" />
      </div>
      <UiDither shape="wave" class="h-24 w-full dither-fade-mask" />
    </div>

    <StoryReview :story="story" :skipped-keys="session.skippedKeys" />

    <div v-if="skippedWords.length > 0" class="divider flex flex-col gap-5">
      <h3 class="text-2xl font-semibold tracking-tight">Words to practice</h3>
      <DictionarySkippedWordList :words="skippedWords" />
    </div>
  </section>
</template>
