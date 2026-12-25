<script setup lang="ts">
import { millisecondsInSecond, secondsInMinute } from 'date-fns/constants'
import { computed, onMounted, useTemplateRef } from 'vue'

import type { PlayableStory } from '#shared/types/corpus'
import type { Stat } from '~/components/ui/StatList.vue'
import { useAnimatedHeight } from '~/composables/page/useAnimatedHeight'
import { useConfetti } from '~/composables/page/useConfetti'
import { useBrowserData } from '~/composables/useBrowserData'
import { measureTyping } from '~/practice/core/measures'
import { usePracticeHistoryStore } from '~/practice/stores/records/practice-history'
import { useBehaviorStore } from '~/practice/stores/session/behavior'
import { useTimerStore } from '~/practice/stores/session/timer'
import { useTypingStore } from '~/practice/stores/typing'
import { useMeaningsStore } from '~/stores/dictionary/meanings'
import { formatProgressKey } from '~/utils/storage/profile/record-keys'

export interface StorySummaryProps {
  /** Finished story. */
  story: PlayableStory
  /** English name of the language that was typed. */
  languageName: string
  /** Language and level, such as `French A1`. */
  levelLabel: string
  /** True when no story of the level is left to finish. */
  isLevelFinished: boolean
  /** Route to the next story in this level, or an empty string after the last one. */
  nextStoryPath: string
}

const props = defineProps<StorySummaryProps>()

const historyStore = usePracticeHistoryStore()
const meanings = useMeaningsStore()
const behavior = useBehaviorStore()
const timer = useTimerStore()
const typing = useTypingStore('session')

const heroRef = useTemplateRef('hero')
const { celebrate } = useConfetti(heroRef)

const praise = computed(() =>
  props.isLevelFinished ? `You finished ${props.levelLabel}!` : 'You did it!',
)
const milestone = computed(() => {
  // The history saves in the background, so this story may not be in it yet.
  const key = formatProgressKey({ storyId: props.story.id, direction: props.story.direction })
  const count = new Set([...historyStore.finishedKeys, key]).size
  return count === 1 ? 'That’s your first story.' : `That’s ${count} stories now.`
})

const measured = computed(() =>
  measureTyping({
    wordCount: props.story.wordCount,
    skippedCount: typing.core.skippedWords.length,
    activeDurationMs: timer.activeDurationMs,
  }),
)

/** Split the time of one story into minutes and seconds. Leaves out minutes when there are none. */
function splitStoryTime(durationMs: number): Stat['parts'] {
  const totalSeconds = Math.floor(durationMs / millisecondsInSecond)
  const minutes = Math.floor(totalSeconds / secondsInMinute)
  const seconds = { value: totalSeconds % secondsInMinute, suffix: ' s' }
  return minutes > 0 ? [{ value: minutes, suffix: ' min' }, seconds] : [seconds]
}

const stats = computed(() => {
  const { typedCount, wordsPerMinute } = measured.value
  return [
    { id: 'words-typed', label: 'Words typed', parts: [{ value: typedCount, suffix: '' }] },
    {
      id: 'accuracy',
      label: 'Accuracy',
      parts: [{ value: behavior.accuracyPercent, suffix: '%' }],
    },
    {
      id: 'speed',
      label: 'Words a minute',
      parts: [{ value: wordsPerMinute, suffix: '' }],
    },
    { id: 'time', label: 'Time', parts: splitStoryTime(timer.activeDurationMs) },
  ]
})

const shareMeta = computed(() => `I translated this ${props.levelLabel} story`)

const { data: wordsToPractice } = useBrowserData(
  () => `practice-words:${props.story.id}`,
  async () => {
    const found = await Promise.all(
      typing.core.wordsToPractice.map((item) => meanings.findPracticeWord(item, props.story)),
    )
    return found.filter((item) => item !== undefined)
  },
  { default: () => [] },
)

useAnimatedHeight(useTemplateRef('wordFrame'))

onMounted(() => {
  if (measured.value.isMostlyTyped) {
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

    <div>
      <div>
        <div ref="wordFrame">
          <div v-if="wordsToPractice.length > 0" class="flex flex-col gap-6 pb-16 sm:pb-24">
            <h3 class="text-2xl font-semibold tracking-tight">Words to practice</h3>
            <DictionarySkippedWordList :words="wordsToPractice" />
          </div>
        </div>
      </div>
      <div class="flex flex-col items-start gap-8">
        <PracticeStoryReview :story="story" :skipped-keys="typing.core.skippedKeys" />
        <UiButton data-action="play-again" @click="typing.restart">Practice again</UiButton>
      </div>
    </div>
  </section>
</template>
