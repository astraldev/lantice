<script setup lang="ts">
import { millisecondsInMinute, minutesInHour } from 'date-fns/constants'
import { countBy, sumBy, uniq } from 'es-toolkit'
import { storeToRefs } from 'pinia'
import { computed } from 'vue'

import type { Stat } from '~/components/ui/StatList.vue'
import { usePageSeo } from '~/composables/page/usePageSeo'
import { calculateAccuracyPercent } from '~/practice/core/measures'
import { useContinuePractice } from '~/practice/routes/useContinuePractice'
import { hasPlace, usePracticeHistoryStore } from '~/practice/stores/records/practice-history'
import { useWordsStore } from '~/practice/stores/records/words'
import { useWordPanelStore } from '~/stores/dictionary/word-panel'
import { useSettingsStore } from '~/stores/profile/settings'
import { findSupportedLanguage, LANGUAGE_OPTIONS } from '~/utils/languages'

const settings = useSettingsStore()
const historyStore = usePracticeHistoryStore()
const wordsStore = useWordsStore()
const wordPanel = useWordPanelStore()
const continuePractice = useContinuePractice()

const { sessions, finishedKeys } = storeToRefs(historyStore)
const { words, knownCounts } = storeToRefs(wordsStore)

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
  const minutes = { value: totalMinutes % minutesInHour, suffix: 'm' }
  return hours > 0 ? [{ value: hours, suffix: 'h' }, minutes] : [minutes]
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
      label: 'Stories',
      parts: [{ value: finishedKeys.value.size, suffix: '' }],
    },
    { id: 'practice-time', label: 'Practice time', parts: splitPracticeTime(durationMs) },
    { id: 'accuracy', label: 'Accuracy', parts: [{ value: accuracy, suffix: '%' }] },
  ]
})

const knownWords = computed(() =>
  Array.from(knownCounts.value, ([code, value]) => ({
    id: code,
    label: `${findSupportedLanguage(code)?.name ?? code} known`,
    parts: [{ value, suffix: '' }],
  })),
)

const shareMeta = computed(() => {
  const codes = uniq(sessions.value.map((item) => item.language))
  const names = codes.map((code) => findSupportedLanguage(code)?.name ?? code)
  return `I practice ${new Intl.ListFormat('en-GB').format(names)}`
})

const hasWords = computed(() => knownWords.value.length > 0 || words.value.length > 0)
/** Words to practice in the chosen language, which are the ones that a round asks for. */
const listedWords = computed(() =>
  words.value.filter((item) => item.language === settings.language.code),
)
const { previewWordCount } = useAppConfig().profile
const previewWords = computed(() => listedWords.value.slice(0, previewWordCount))

/** Languages the person has words in and the chosen one, with the most words to practice first. */
const languageOptions = computed(() => {
  const counts = countBy(words.value, (item) => item.language)
  const { code: chosen } = settings.language
  return LANGUAGE_OPTIONS.map((option) => ({ ...option, count: counts[option.value] ?? 0 }))
    .filter(
      ({ value, count }) => count > 0 || knownCounts.value.has(value) || value === chosen,
    )
    .toSorted((a, b) => b.count - a.count)
})
/** The whole app follows this choice, because the person goes on in that language. */
const pickedLanguage = computed({
  get: () => settings.language.code,
  set: (language) => settings.chooseCourse({ language }),
})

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

    <UiStatList
      class="grid-cols-[1fr_auto_1fr] sm:grid-cols-3"
      :stats="stats"
      :is-ready="isReady"
    />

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

      <section aria-labelledby="your-words" class="divider flex flex-col gap-6">
        <h2 id="your-words" class="text-xl font-semibold tracking-tight">Words</h2>
        <UiSkeleton
          v-if="!isReady"
          :count="1"
          shape-class="h-15 w-28 rounded-2xl"
          class="flex"
        />
        <p v-else-if="!hasWords" class="animate-appear text-(--ink-secondary)">
          Words you type without help are counted here, and words you miss wait here for
          practice.
        </p>
        <UiStatList
          v-if="isReady && knownWords.length > 0"
          data-view="known-words"
          class="animate-appear grid-cols-2 sm:grid-cols-3"
          :stats="knownWords"
          is-ready
        >
          <template #action="{ stat }">
            <ProfileKnownWordDialog :language="stat.id" />
          </template>
        </UiStatList>

        <div
          v-if="isReady && words.length > 0"
          class="flex animate-appear flex-col items-start gap-4"
        >
          <div class="flex flex-col gap-1">
            <h3 class="text-lg font-semibold tracking-tight">
              Words to practice
              <span
                v-if="listedWords.length > 0"
                class="font-normal text-(--ink-secondary) tabular-nums"
                >· {{ listedWords.length }}</span
              >
            </h3>
            <p class="text-(--ink-secondary)">
              Words you skipped or needed help with. They leave the list once you type them
              without help a few times.
            </p>
          </div>
          <div class="flex flex-wrap gap-3">
            <UiSelect
              data-action="pick-words-language"
              v-model="pickedLanguage"
              :options="languageOptions"
              aria-label="Language to practice"
            />
            <UiButton
              v-if="listedWords.length > 0"
              data-action="practice-words"
              to="/practice/words"
              >Practice words</UiButton
            >
          </div>
          <p v-if="listedWords.length === 0" class="text-(--ink-secondary)">
            No {{ settings.language.name }} words to practice.
          </p>
          <template v-else>
            <DictionaryWordChipList :words="previewWords" @picked="wordPanel.show" />
            <ProfileWordListDialog
              v-if="listedWords.length > previewWords.length"
              :title="`${settings.language.name} words to practice`"
              :language="settings.language.code"
              :words="listedWords"
              kind="missed"
            >
              <template #trigger>
                <UiButton data-action="show-all-words">Show all</UiButton>
              </template>
            </ProfileWordListDialog>
          </template>
        </div>
      </section>

      <ProfileAboutYou />
    </div>
  </div>
</template>
