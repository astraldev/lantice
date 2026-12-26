<script setup lang="ts">
import { millisecondsInMinute, minutesInHour } from 'date-fns/constants'
import { sumBy, uniq } from 'es-toolkit'
import { storeToRefs } from 'pinia'
import { computed, shallowRef } from 'vue'

import type { Stat } from '~/components/ui/StatList.vue'
import { usePageSeo } from '~/composables/page/usePageSeo'
import { calculateAccuracyPercent } from '~/practice/core/measures'
import { useContinuePractice } from '~/practice/routes/useContinuePractice'
import { hasPlace, usePracticeHistoryStore } from '~/practice/stores/records/practice-history'
import { useWordsStore } from '~/practice/stores/records/words'
import { useSettingsStore } from '~/stores/profile/settings'
import { findSupportedLanguage } from '~/utils/languages'

const settings = useSettingsStore()
const historyStore = usePracticeHistoryStore()
const wordsStore = useWordsStore()
const continuePractice = useContinuePractice()

const { sessions, finishedKeys } = storeToRefs(historyStore)
const { words, knownCounts } = storeToRefs(wordsStore)

const showsAllWords = shallowRef(false)

const isReady = computed(() => historyStore.isReady && wordsStore.isReady)

const recentSessions = computed(() =>
  sessions.value.filter((item) => item.completed || hasPlace(item)).slice(0, 6),
)

/**
 * Split the total practice time into hours and minutes. Leaves out hours when there are none.
 */
function splitPracticeTime(durationMs: number): Stat['parts'] {
  const totalMinutes = Math.round(durationMs / millisecondsInMinute)
  const hours = Math.floor(totalMinutes / minutesInHour)
  const minutes = { value: totalMinutes % minutesInHour, suffix: ' min' }
  return hours > 0 ? [{ value: hours, suffix: ' h' }, minutes] : [minutes]
}

const stats = computed(() => {
  const totalTypedChars = sumBy(sessions.value, (item) => item.totalTypedChars ?? 0)
  const correctChars = sumBy(sessions.value, (item) => item.correctChars ?? 0)
  const accuracy = totalTypedChars
    ? calculateAccuracyPercent({ correctChars, totalTypedChars })
    : 0
  const durationMs = sumBy(sessions.value, (item) => item.activeDurationMs)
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

const knownWords = computed(() =>
  Array.from(knownCounts.value, ([code, value]) => ({
    id: code,
    label: findSupportedLanguage(code)?.name ?? code,
    parts: [{ value, suffix: '' }],
  })),
)

const shareMeta = computed(() => {
  const codes = uniq(sessions.value.map((item) => item.language))
  const names = codes.map((code) => findSupportedLanguage(code)?.name ?? code)
  return `I practice ${new Intl.ListFormat('en-GB').format(names)}`
})

const visibleWords = computed(() =>
  showsAllWords.value ? words.value : words.value.slice(0, 24),
)
/** The words page asks only for words of the chosen language. */
const hasWordsToPractice = computed(
  () => isReady.value && words.value.some((item) => item.language === settings.language.code),
)
const hasMoreWords = computed(() => visibleWords.value.length < words.value.length)

usePageSeo({
  title: 'Profile',
  description: 'Your finished stories, the words you know and the words to practice.',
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
          path="/"
        />
      </div>
      <UiButton
        data-action="continue-practice"
        variant="primary"
        :to="continuePractice.path.value"
        >{{ continuePractice.label.value }}</UiButton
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

      <section aria-labelledby="known-words" class="divider flex flex-col gap-4">
        <h2 id="known-words" class="text-xl font-semibold tracking-tight">Words you know</h2>
        <UiSkeleton
          v-if="!isReady"
          :count="1"
          shape-class="h-15 w-28 rounded-2xl"
          class="flex"
        />
        <UiStatList
          v-else-if="knownWords.length > 0"
          data-view="known-words"
          class="animate-appear grid-cols-2 sm:grid-cols-3"
          :stats="knownWords"
          is-ready
        />
        <p v-else class="animate-appear text-(--ink-secondary)">
          The number of words you type without help shows up here.
        </p>
      </section>

      <section
        aria-labelledby="words-to-practice"
        class="divider flex flex-col items-start gap-4"
      >
        <h2 id="words-to-practice" class="text-xl font-semibold tracking-tight">
          Words to practice
        </h2>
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
          Words you skip or need a lot of help with show up here.
        </p>
        <div class="flex flex-wrap gap-3">
          <UiButton
            v-if="hasWordsToPractice"
            data-action="practice-words"
            class="animate-appear"
            to="/practice/words"
            >Practice {{ settings.language.name }} words</UiButton
          >
          <UiButton
            v-if="hasMoreWords"
            data-action="show-all-words"
            @click="showsAllWords = true"
          >
            Show all {{ words.length }}
          </UiButton>
        </div>
      </section>
    </div>
  </div>
</template>
