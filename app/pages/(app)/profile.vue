<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed, ref, shallowRef, useId, watch } from 'vue'
import type { PracticeSessionRecord } from '~~/shared/types/account'

import type { SkippedWordDisplayItem } from '~/components/dictionary/SkippedWordList.vue'
import { useAccountStore } from '~/stores/account'
import { usePracticeHistoryStore } from '~/stores/practiceHistory'
import { useSkippedWordsStore } from '~/stores/skippedWords'
import { calculateAccuracyPercent } from '~/utils/practiceMetrics'
import { formatPracticePath } from '~/utils/practiceRoute'
import { formatPracticeTime } from '~/utils/time'

const WORD_PREVIEW_COUNT = 12
const STORY_PREVIEW_COUNT = 5

const router = useRouter()
const nameInputId = useId()

const accountStore = useAccountStore()
const historyStore = usePracticeHistoryStore()
const skippedWordsStore = useSkippedWordsStore()

const { account } = storeToRefs(accountStore)
const { sessions, latestSession, isReady: hasSessions } = storeToRefs(historyStore)
const { sortedWords, isReady: hasWords } = storeToRefs(skippedWordsStore)

const nameDraft = ref('')
const showsAllWords = shallowRef(false)

const finishedCount = computed(
  () => sessions.value.filter((item) => item.completed || item.finishedOnce).length,
)
// Values wait for this device's data, so a zero is never shown and then replaced.
const dataClass = computed(() => (hasSessions.value && hasWords.value ? '' : 'invisible'))
const recentSessions = computed(() =>
  sessions.value
    .toSorted((a, b) => b.updatedAtMs - a.updatedAtMs)
    .slice(0, STORY_PREVIEW_COUNT),
)
const accuracy = computed(() => {
  const totalTypedChars = sumOf((item) => item.totalTypedChars ?? 0)
  if (totalTypedChars === 0) return 0
  return calculateAccuracyPercent({
    correctChars: sumOf((item) => item.correctChars ?? 0),
    totalTypedChars,
  })
})
const stats = computed(() => [
  { label: 'Stories finished', value: String(finishedCount.value) },
  {
    label: 'Practice time',
    value: formatPracticeTime(sumOf((item) => item.activeDurationMs)),
  },
  { label: 'Accuracy', value: `${accuracy.value}%` },
  { label: 'Skipped words', value: String(sortedWords.value.length) },
])
const continuePath = computed(() => {
  const latest = latestSession.value
  return latest && !latest.completed
    ? formatPracticePath(latest.language, latest.level, latest.storyId)
    : '/practice'
})
const isNameUnchanged = computed(() => {
  const trimmed = nameDraft.value.trim()
  return !trimmed || trimmed === account.value?.displayName
})
const skippedItems = computed<SkippedWordDisplayItem[]>(() =>
  sortedWords.value.map((entry) => ({
    key: entry.id,
    word: entry.word,
    gloss: entry.gloss,
    sourceSentence: entry.sourceSentence,
    language: entry.language,
  })),
)

const visibleWords = computed(() =>
  showsAllWords.value ? skippedItems.value : skippedItems.value.slice(0, WORD_PREVIEW_COUNT),
)
const hasMoreWords = computed(() => visibleWords.value.length < skippedItems.value.length)

function sumOf(read: (item: PracticeSessionRecord) => number): number {
  return sessions.value.reduce((sum, item) => sum + read(item), 0)
}

function showAllWords() {
  showsAllWords.value = true
}

async function handleSaveName() {
  await accountStore.updateDisplayName(nameDraft.value)
}

async function handleDelete() {
  await accountStore.deleteAccount()
  await router.push('/')
}

watch(
  account,
  (value) => {
    if (value) nameDraft.value = value.displayName
  },
  { immediate: true },
)

useSeoMeta({
  title: 'Profile',
  description: 'Your finished stories, skipped words, and settings.',
})
</script>

<template>
  <div class="flex flex-col gap-12">
    <SitePageHeader title="Profile">
      <div class="flex flex-wrap gap-3">
        <SyncDialog />
        <UiButton variant="primary" :to="continuePath">Continue reading</UiButton>
      </div>
    </SitePageHeader>

    <dl class="grid grid-cols-2 gap-6 sm:grid-cols-4">
      <div v-for="stat in stats" :key="stat.label" class="flex flex-col-reverse">
        <dt class="text-(--ink-secondary)">{{ stat.label }}</dt>
        <dd :class="dataClass" class="text-2xl font-semibold tabular-nums sm:text-3xl">
          {{ stat.value }}
        </dd>
      </div>
    </dl>

    <div :class="dataClass" class="grid min-h-48 items-start gap-12 md:grid-cols-2">
      <section aria-labelledby="recent-stories" class="flex flex-col gap-4">
        <h2 id="recent-stories" class="text-xl font-semibold tracking-tight">
          Recent stories
        </h2>
        <ProfileStoryList v-if="recentSessions.length > 0" :sessions="recentSessions" />
        <p v-else class="text-(--ink-secondary)">Stories you open show up here.</p>
      </section>

      <section aria-labelledby="skipped-words" class="flex flex-col items-start gap-4">
        <h2 id="skipped-words" class="text-xl font-semibold tracking-tight">Skipped words</h2>
        <DictionarySkippedWordList v-if="visibleWords.length > 0" :items="visibleWords" />
        <p v-else class="text-(--ink-secondary)">Words you skip in a story show up here.</p>
        <UiButton v-if="hasMoreWords" @click="showAllWords">
          Show all {{ skippedItems.length }}
        </UiButton>
      </section>
    </div>

    <section
      aria-labelledby="settings"
      class="flex flex-col gap-5 border-t border-(--border-subtle) pt-8"
    >
      <h2 id="settings" class="text-xl font-semibold tracking-tight">Settings</h2>
      <div class="flex flex-wrap items-end justify-between gap-5">
        <form class="flex flex-wrap items-end gap-3" @submit.prevent="handleSaveName">
          <div class="flex flex-col gap-1.5">
            <label :for="nameInputId">Name</label>
            <input
              :id="nameInputId"
              v-model="nameDraft"
              type="text"
              maxlength="40"
              autocomplete="given-name"
              class="field w-64 px-4"
            />
          </div>
          <UiButton type="submit" :disabled="isNameUnchanged">Save name</UiButton>
        </form>
        <ProfileDeleteDialog @confirmed="handleDelete" />
      </div>
    </section>
  </div>
</template>
