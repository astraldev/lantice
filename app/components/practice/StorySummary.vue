<script setup lang="ts">
import { computed, onMounted, shallowRef, useTemplateRef } from 'vue'
import type { PlayableStory } from '~~/shared/types/corpus'

import { useAnimatedHeight } from '~/composables/useAnimatedHeight'
import { useConfetti } from '~/composables/useConfetti'
import { usePracticeWords } from '~/composables/usePracticeWords'
import type { PracticeWord } from '~/composables/usePracticeWords'
import type { TranslationSession } from '~/composables/useTranslationSession'
import { usePracticeHistoryStore } from '~/stores/practice/practice-history'
import {
  calculateAccuracyPercent,
  calculateWordsPerMinute,
  deservesConfetti,
} from '~/utils/practice/metrics'
import { formatProgressKey } from '~/utils/storage/snapshot'
import { splitStoryTime } from '~/utils/time'

export interface StorySummaryProps {
  /** Finished story. */
  story: PlayableStory
  /** Session the story was finished in. */
  session: TranslationSession
  /** Practice time without pauses. */
  activeDurationMs: number
  /** Name of the language that was typed. */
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

const heroRef = useTemplateRef('hero')
const { celebrate } = useConfetti(heroRef)

const praise = computed(() =>
  props.isLevelFinished ? `You finished ${props.levelLabel}!` : 'You did it!',
)
const milestone = computed(() => {
  // The finished story may still be on its way into the history.
  const key = formatProgressKey({ storyId: props.story.id, direction: props.story.direction })
  const count = new Set([...historyStore.finishedKeys, key]).size
  return count === 1 ? 'That’s your first story.' : `That’s ${count} stories now.`
})

const stats = computed(() => {
  const { activeDurationMs, session, story } = props
  const wordCount = story.wordCount - session.skippedWords.length
  const measures = [
    { id: 'words-typed', label: 'Words typed', parts: [{ value: wordCount, suffix: '' }] },
    {
      id: 'accuracy',
      label: 'Accuracy',
      parts: [{ value: calculateAccuracyPercent(session), suffix: '%' }],
    },
    {
      id: 'speed',
      label: 'Words a minute',
      parts: [{ value: calculateWordsPerMinute({ wordCount, activeDurationMs }), suffix: '' }],
    },
    { id: 'time', label: 'Time', parts: splitStoryTime(activeDurationMs) },
  ]
  // A zero says nothing good, so it is left out.
  return measures
    .map((stat) => ({ ...stat, parts: stat.parts.filter((part) => part.value > 0) }))
    .filter((stat) => stat.parts.length > 0)
})

const shareMeta = computed(() => `I translated this ${props.levelLabel} story`)

const practiceWords = usePracticeWords()
/** English words wait for the dictionary, so the list fills in after the summary shows. */
const skippedWords = shallowRef<PracticeWord[]>([])

useAnimatedHeight(useTemplateRef('practiceWordsContent'))

async function findSkippedWords() {
  const found = await Promise.all(
    props.session.skippedWords.map((item) => practiceWords.read(item, props.story)),
  )
  skippedWords.value = found.filter((item) => item !== undefined)
}

onMounted(() => {
  void findSkippedWords()
  const { session, story } = props
  if (
    deservesConfetti({
      wordCount: story.wordCount,
      skippedCount: session.skippedWords.length,
    })
  ) {
    void celebrate({ particleCount: 60, spread: 90, startVelocity: 32 })
  }
})
</script>

<template>
  <section
    data-view="story-summary"
    aria-label="Story summary"
    class="flex flex-col gap-16 py-4 sm:gap-24 sm:py-10"
  >
    <div class="flex flex-col gap-12 sm:gap-16">
      <div ref="hero" class="grid items-center gap-12 md:grid-cols-[1.4fr_1fr]">
        <div class="flex flex-col items-start gap-8">
          <div class="flex flex-col gap-4">
            <div class="flex items-start justify-between gap-4">
              <h2 class="text-4xl font-semibold tracking-tight sm:text-6xl">{{ praise }}</h2>
              <ShareDialog
                :title="story.title"
                :language="story.language"
                :meta="shareMeta"
                :stats="stats"
                illustration="reading"
                is-icon-only
                class="shrink-0"
              />
            </div>
            <p class="max-w-md text-lg leading-relaxed text-(--ink-secondary) sm:text-xl">
              You rewrote
              <bdi class="font-medium text-(--ink-primary)">{{ story.title }}</bdi> in
              {{ languageName }}. {{ milestone }}
            </p>
          </div>

          <UiButton
            v-if="nextStoryPath"
            data-action="next-story"
            variant="primary"
            :to="nextStoryPath"
          >
            Next story
          </UiButton>
          <UiButton v-else data-action="pick-new-level" variant="primary" to="/languages"
            >Pick a new level</UiButton
          >
        </div>
        <UiIllustration name="reading" alt="" figure-class="max-md:hidden" />
      </div>

      <UiStatList
        :stats="stats"
        is-ready
        class="grid-cols-2 gap-x-6 gap-y-8 tile p-6 sm:auto-cols-fr sm:grid-flow-col sm:grid-cols-none sm:p-8"
      />
    </div>

    <!-- Takes back the gap above it until it has words, so an empty list leaves no space. -->
    <div class="-mt-16 sm:-mt-24">
      <div ref="practiceWordsContent">
        <div v-if="skippedWords.length > 0" class="flex flex-col gap-6 pt-16 sm:pt-24">
          <h3 class="text-2xl font-semibold tracking-tight">Words to practice</h3>
          <DictionarySkippedWordList :words="skippedWords" />
        </div>
      </div>
    </div>

    <div class="flex flex-col items-start gap-8">
      <PracticeStoryReview :story="story" :skipped-keys="session.skippedKeys" />
      <UiButton data-action="play-again" @click="emit('restarted')">Practice again</UiButton>
    </div>
  </section>
</template>
