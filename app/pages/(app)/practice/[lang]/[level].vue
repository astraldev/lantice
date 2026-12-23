<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed, useTemplateRef, watch } from 'vue'
import { SAMPLE_FRENCH_STORY } from '~~/shared/data/sampleFrenchStory'
import { formatWordKey } from '~~/shared/utils/wordKey'

import type PracticeTranslationCanvas from '~/components/practice/TranslationCanvas.vue'
import { useSessionTimer } from '~/composables/useSessionTimer'
import { useTranslationSession } from '~/composables/useTranslationSession'
import { useAccountStore } from '~/stores/account'
import { usePracticeHistoryStore } from '~/stores/practiceHistory'
import { useSkippedWordsStore } from '~/stores/skippedWords'
import { calculateAccuracyPercent, calculateWordsPerMinute } from '~/utils/practiceMetrics'
import { findSupportedLanguage } from '~/utils/practiceRoute'
import { formatElapsedDuration } from '~/utils/time'

definePageMeta({
  layout: 'practice',
  validate(route) {
    const lang = typeof route.params.lang === 'string' ? route.params.lang : ''
    const level =
      typeof route.params.level === 'string' ? route.params.level.toUpperCase() : ''
    const entry = findSupportedLanguage(lang)
    return Boolean(entry && entry.available && level === 'A1')
  },
})

const story = SAMPLE_FRENCH_STORY
const canvasRef = useTemplateRef<InstanceType<typeof PracticeTranslationCanvas>>('canvas')

const accountStore = useAccountStore()
const historyStore = usePracticeHistoryStore()
const skippedWordsStore = useSkippedWordsStore()
const { hasAccount, strictAccents, showWordSlots } = storeToRefs(accountStore)

const session = useTranslationSession({ story, strictAccents })
const timer = useSessionTimer({ isCompleted: session.isCompleted })

const activeTokens = computed(() => session.activeSentence.value?.tokens ?? [])
const storyAccents = computed(() => story.accents ?? [])
const showAccentBar = computed(() => strictAccents.value && storyAccents.value.length > 0)
const accentBarLabel = computed(() => `${story.languageLabel} accented characters`)
const skippedKeys = computed(() =>
  session.skippedRecords.value.map((entry) =>
    formatWordKey(entry.sentenceIndex, entry.wordIndex),
  ),
)
const sentenceProgressLabel = computed(() => {
  const current = Math.min(session.sentenceIndex.value + 1, story.sentences.length)
  return `${current} / ${story.sentences.length}`
})
const progressPercent = computed(() => {
  if (session.isCompleted.value) return 100
  return Math.round((session.sentenceIndex.value / story.sentences.length) * 100)
})
const formattedDuration = computed(() => formatElapsedDuration(timer.activeDurationMs.value))
const wordsPerMinute = computed(() =>
  calculateWordsPerMinute({
    correctChars: session.correctChars.value,
    activeDurationMs: timer.activeDurationMs.value,
  }),
)
const accuracyPercent = computed(() =>
  calculateAccuracyPercent({
    correctChars: session.correctChars.value,
    totalTypedChars: session.totalTypedChars.value,
  }),
)

function persistSession() {
  return historyStore.saveSession({
    storyId: story.id,
    storyTitle: story.sourceTitle,
    language: story.language,
    level: story.level,
    sentenceIndex: session.sentenceIndex.value,
    sentenceCount: story.sentences.length,
    wordIndex: session.wordIndex.value,
    activeDurationMs: timer.activeDurationMs.value,
    completed: session.isCompleted.value,
    updatedAtMs: Date.now(),
  })
}

async function handleType(char: string) {
  if (timer.isPaused.value) return
  timer.start()
  const previousCount = session.completedKeys.value.length
  session.typeChar(char)
  if (session.completedKeys.value.length !== previousCount || session.isCompleted.value) {
    await persistSession()
  }
}

async function handleInsertAccent(char: string) {
  await handleType(char)
  canvasRef.value?.focusInput()
}

function handlePeek() {
  if (timer.isPaused.value) return
  timer.start()
  session.peek()
  canvasRef.value?.focusInput()
}

async function handleSkip() {
  if (timer.isPaused.value) return
  timer.start()
  const previousCount = session.skippedRecords.value.length
  session.skip()
  const latest = session.skippedRecords.value[previousCount]
  if (latest) {
    await skippedWordsStore.recordSkippedWord({
      language: story.language,
      word: latest.word,
      gloss: latest.gloss,
      sourceSentence: latest.sourceSentence,
    })
  }
  await persistSession()
  canvasRef.value?.focusInput()
}

async function handlePause() {
  timer.pause()
  await persistSession()
}

function handleRestart() {
  session.reset()
  timer.reset()
}

function handleStrictAccentsChange(value: boolean) {
  void accountStore.updatePreferences({ strictAccents: value })
}

function handleShowWordSlotsChange(value: boolean) {
  void accountStore.updatePreferences({ showWordSlots: value })
}

watch(timer.isPaused, (paused) => {
  if (paused) void persistSession()
})

watch(session.isCompleted, (done) => {
  if (done) void persistSession()
})

useSeoMeta({
  title: `${story.sourceTitle} · Practice`,
  description: `Translate ${story.sourceTitle} into ${story.languageLabel} (${story.level}).`,
})
</script>

<template>
  <PracticeHeader
    :language-label="story.languageLabel"
    :level="story.level"
    :sentence-progress-label="sentenceProgressLabel"
    :formatted-duration="formattedDuration"
    :show-profile-link="hasAccount"
    @paused="handlePause"
  />

  <div class="mx-auto w-full max-w-3xl px-4 sm:px-6">
    <progress
      :value="progressPercent"
      max="100"
      aria-label="Story progress"
      class="story-progress block h-1 w-full overflow-hidden rounded-full"
    />
  </div>

  <main
    id="main-content"
    class="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-10"
  >
    <PracticeStorySummary
      v-if="session.isCompleted.value"
      :story="story"
      :formatted-duration="formattedDuration"
      :words-per-minute="wordsPerMinute"
      :accuracy-percent="accuracyPercent"
      :skipped-records="session.skippedRecords.value"
      @restarted="handleRestart"
    />

    <template v-else>
      <PracticeSourceStoryPane
        :sentences="story.sentences"
        :active-sentence-index="session.sentenceIndex.value"
      />

      <PracticeTranslationCanvas
        ref="canvas"
        :sentence-index="session.sentenceIndex.value"
        :word-index="session.wordIndex.value"
        :tokens="activeTokens"
        :completed-keys="session.completedKeys.value"
        :skipped-keys="skippedKeys"
        :current-input="session.currentInput.value"
        :is-current-word-complete="session.isWordComplete.value"
        :has-typo-flash="session.hasTypoFlash.value"
        :show-word-slots="showWordSlots"
        :is-paused="timer.isPaused.value"
        :language-label="story.languageLabel"
        @typed="handleType"
        @backspaced="session.backspace"
        @skipped="handleSkip"
        @peeked="handlePeek"
        @paused="handlePause"
      />

      <PracticeAccentBar
        v-if="showAccentBar"
        :characters="storyAccents"
        :label="accentBarLabel"
        @inserted="handleInsertAccent"
      />

      <div
        class="flex flex-wrap items-center justify-between gap-3 border-t border-(--border-subtle) pt-4"
      >
        <div class="flex flex-wrap items-center gap-3">
          <UiButton variant="ghost" @click="handleSkip">
            <Icon name="lucide:skip-forward" class="size-4" aria-hidden="true" />
            <span>Skip word</span>
          </UiButton>
          <UiButton variant="ghost" @click="handlePeek">
            <Icon name="lucide:eye" class="size-4" aria-hidden="true" />
            <span>Peek letter</span>
          </UiButton>
        </div>

        <p class="hidden text-base text-(--ink-muted) sm:block">
          Tab skip · Alt peek · Esc pause
        </p>
      </div>
    </template>
  </main>

  <PracticePauseDialog
    v-model:open="timer.isPaused.value"
    :strict-accents="strictAccents"
    :show-word-slots="showWordSlots"
    :story-title="story.title"
    @update:strict-accents="handleStrictAccentsChange"
    @update:show-word-slots="handleShowWordSlotsChange"
    @restarted="handleRestart"
  />
</template>
