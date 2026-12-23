<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed, shallowRef } from 'vue'

import { useCourseStore } from '~/stores/practice/course'
import { usePracticeHistoryStore } from '~/stores/practice/practice-history'
import { useSkippedWordsStore } from '~/stores/practice/skipped-words'
import { calculateAccuracyPercent } from '~/utils/practice/metrics'
import { formatPracticePath } from '~/utils/practice/route'
import type { PracticeSessionRecord } from '~/utils/storage/snapshot'
import { formatPracticeTime } from '~/utils/time'

const WORD_PREVIEW_COUNT = 24
const STORY_PREVIEW_COUNT = 6

const courseStore = useCourseStore()
const historyStore = usePracticeHistoryStore()
const wordsStore = useSkippedWordsStore()
const { sessions, finishedIds } = storeToRefs(historyStore)
const { words } = storeToRefs(wordsStore)

const showsAllWords = shallowRef(false)

// Values wait for this device's data, so a zero is never shown and then replaced.
const dataClass = computed(() =>
  historyStore.isReady && wordsStore.isReady ? '' : 'invisible',
)
const recentSessions = computed(() => sessions.value.slice(0, STORY_PREVIEW_COUNT))
const stats = computed(() => {
  const totalTypedChars = sumOf((item) => item.totalTypedChars ?? 0)
  const correctChars = sumOf((item) => item.correctChars ?? 0)
  const accuracy = totalTypedChars
    ? calculateAccuracyPercent({ correctChars, totalTypedChars })
    : 0
  const durationMs = sumOf((item) => item.activeDurationMs)
  return [
    { label: 'Stories finished', value: String(finishedIds.value.size) },
    { label: 'Practice time', value: formatPracticeTime(durationMs) },
    { label: 'Accuracy', value: `${accuracy}%` },
  ]
})
const continuePath = computed(() => {
  const latest = sessions.value.find((item) => item.language === courseStore.language.code)
  if (!latest || latest.completed) {
    return '/practice'
  }
  return formatPracticePath(latest.language, latest.level, latest.storyId)
})
const visibleWords = computed(() =>
  showsAllWords.value ? words.value : words.value.slice(0, WORD_PREVIEW_COUNT),
)
const hasMoreWords = computed(() => visibleWords.value.length < words.value.length)

function sumOf(read: (item: PracticeSessionRecord) => number): number {
  return sessions.value.reduce((sum, item) => sum + read(item), 0)
}

function showAllWords() {
  showsAllWords.value = true
}

useSeoMeta({
  title: 'Profile',
  description: 'Your finished stories and skipped words.',
})
</script>

<template>
  <div class="flex flex-col gap-10">
    <SitePageHeader title="Profile">
      <UiButton variant="primary" :to="continuePath">Continue reading</UiButton>
    </SitePageHeader>

    <dl class="grid grid-cols-3 gap-4 panel p-5 sm:p-6">
      <div v-for="stat in stats" :key="stat.label" class="flex flex-col-reverse justify-end">
        <dt class="text-(--ink-secondary)">{{ stat.label }}</dt>
        <dd :class="dataClass" class="text-2xl font-semibold tabular-nums sm:text-3xl">
          {{ stat.value }}
        </dd>
      </div>
    </dl>

    <div :class="dataClass" class="flex flex-col gap-10">
      <section aria-labelledby="recent-stories" class="flex flex-col gap-4">
        <h2 id="recent-stories" class="text-xl font-semibold tracking-tight">
          Recent stories
        </h2>
        <ProfileStoryList v-if="recentSessions.length > 0" :sessions="recentSessions" />
        <p v-else class="text-(--ink-secondary)">Stories you open show up here.</p>
      </section>

      <section aria-labelledby="skipped-words" class="flex flex-col items-start gap-4">
        <h2 id="skipped-words" class="text-xl font-semibold tracking-tight">Skipped words</h2>
        <DictionarySkippedWordList v-if="visibleWords.length > 0" :words="visibleWords" />
        <p v-else class="text-(--ink-secondary)">Words you skip in a story show up here.</p>
        <UiButton v-if="hasMoreWords" @click="showAllWords">
          Show all {{ words.length }}
        </UiButton>
      </section>
    </div>
  </div>
</template>
