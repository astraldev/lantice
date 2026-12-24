<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed, shallowRef } from 'vue'

import { usePageSeo } from '~/composables/usePageSeo'
import { useCourseStore } from '~/stores/practice/course'
import { usePracticeHistoryStore } from '~/stores/practice/practice-history'
import { useSkippedWordsStore } from '~/stores/practice/skipped-words'
import { calculateAccuracyPercent } from '~/utils/practice/metrics'
import { findSupportedLanguage, formatPracticePath } from '~/utils/practice/route'
import type { PracticeSessionRecord } from '~/utils/storage/snapshot'
import { splitPracticeTime } from '~/utils/time'

const WORD_PREVIEW_COUNT = 24
const STORY_PREVIEW_COUNT = 6

const courseStore = useCourseStore()
const historyStore = usePracticeHistoryStore()
const wordsStore = useSkippedWordsStore()

const { sessions, finishedKeys } = storeToRefs(historyStore)
const { words } = storeToRefs(wordsStore)

const showsAllWords = shallowRef(false)

const isReady = computed(() => historyStore.isReady && wordsStore.isReady)

const recentSessions = computed(() => sessions.value.slice(0, STORY_PREVIEW_COUNT))

const stats = computed(() => {
  const totalTypedChars = sumOf((item) => item.totalTypedChars ?? 0)
  const correctChars = sumOf((item) => item.correctChars ?? 0)
  const accuracy = totalTypedChars
    ? calculateAccuracyPercent({ correctChars, totalTypedChars })
    : 0
  const durationMs = sumOf((item) => item.activeDurationMs)
  return [
    {
      id: 'stories-finished',
      label: 'Stories finished',
      parts: [{ value: finishedKeys.value.size, suffix: '' }],
    },
    { id: 'practice-time', label: 'Practice time', parts: splitPracticeTime(durationMs) },
    { id: 'accuracy', label: 'Accuracy', parts: [{ value: accuracy, suffix: '%' }] },
  ]
})

const shareMeta = computed(() => {
  const codes = new Set(sessions.value.map((item) => item.language))
  const names = [...codes].map((code) => findSupportedLanguage(code)?.name ?? code)
  return `I practice ${new Intl.ListFormat('en-GB').format(names)}`
})

const continuePath = computed(() => {
  const { language, level, direction } = courseStore.course
  const latest = sessions.value.find(
    (item) =>
      item.language === language &&
      item.level === level &&
      (item.direction ?? 'from-english') === direction,
  )
  if (!latest || latest.completed) {
    return '/practice'
  }
  return formatPracticePath(latest)
})

const visibleWords = computed(() =>
  showsAllWords.value ? words.value : words.value.slice(0, WORD_PREVIEW_COUNT),
)
const hasMoreWords = computed(() => visibleWords.value.length < words.value.length)

function sumOf(read: (item: PracticeSessionRecord) => number) {
  return sessions.value.reduce((sum, item) => sum + read(item), 0)
}

usePageSeo({
  title: 'Profile',
  description: 'Your finished stories and skipped words.',
})
</script>

<template>
  <div class="flex flex-col gap-10">
    <SitePageHeader title="Profile">
      <div v-if="isReady && finishedKeys.size > 0" class="animate-appear">
        <ShareDialog
          title="My progress"
          language="en"
          :meta="shareMeta"
          :stats="stats"
          illustration="reading-side"
        />
      </div>
      <UiButton data-action="continue-reading" variant="primary" :to="continuePath"
        >Continue reading</UiButton
      >
    </SitePageHeader>

    <UiStatList class="grid-cols-3" :stats="stats" :is-ready="isReady" />

    <div data-stagger class="flex flex-col gap-10">
      <section aria-labelledby="recent-stories" class="divider flex flex-col gap-4">
        <h2 id="recent-stories" class="text-xl font-semibold tracking-tight">
          Recent stories
        </h2>
        <UiSkeleton
          v-if="!isReady"
          :count="3"
          shape-class="h-24 rounded-2xl"
          class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
        />
        <ProfileStoryList
          v-else-if="recentSessions.length > 0"
          :sessions="recentSessions"
          class="animate-appear"
        />
        <p v-else class="animate-appear text-(--ink-secondary)">
          Stories you open show up here.
        </p>
      </section>

      <section aria-labelledby="skipped-words" class="divider flex flex-col items-start gap-4">
        <h2 id="skipped-words" class="text-xl font-semibold tracking-tight">Skipped words</h2>
        <UiSkeleton
          v-if="!isReady"
          :count="6"
          shape-class="h-11 w-28 rounded-2xl"
          class="flex flex-wrap gap-2"
        />
        <DictionarySkippedWordList
          v-else-if="visibleWords.length > 0"
          :words="visibleWords"
          class="animate-appear"
        />
        <p v-else class="animate-appear text-(--ink-secondary)">
          Words you skip in a story show up here.
        </p>
        <UiButton
          v-if="hasMoreWords"
          data-action="show-all-words"
          @click="showsAllWords = true"
        >
          Show all {{ words.length }}
        </UiButton>
      </section>
    </div>
  </div>
</template>
