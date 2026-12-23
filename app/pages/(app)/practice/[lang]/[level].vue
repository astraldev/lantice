<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed, nextTick, useTemplateRef, watch } from 'vue'
import type { CefrLevel } from '~~/shared/types/corpus'

import type PracticeTranslationCanvas from '~/components/practice/TranslationCanvas.vue'
import { useCorpusLevel } from '~/composables/useCorpus'
import { useDictionary } from '~/composables/useDictionary'
import { usePracticeRun } from '~/composables/usePracticeRun'
import { useAccountStore } from '~/stores/account'
import { calculateAccuracyPercent, calculateWordsPerMinute } from '~/utils/practiceMetrics'
import { findSupportedLanguage, formatPracticePath } from '~/utils/practiceRoute'
import { formatElapsedDuration } from '~/utils/time'

definePageMeta({
  layout: 'practice',
  validate(route) {
    const language = findSupportedLanguage(String(route.params.lang))
    const level = String(route.params.level).toUpperCase()
    return Boolean(language?.available && language.levels.some((entry) => entry === level))
  },
})

const route = useRoute()
const accountStore = useAccountStore()
const dictionary = useDictionary()
const { strictAccents, showWordSlots } = storeToRefs(accountStore)

const language = computed(() => findSupportedLanguage(String(route.params.lang)))
const level = computed<CefrLevel>(() => {
  const code = String(route.params.level).toUpperCase()
  return language.value?.levels.find((entry) => entry === code) ?? 'A1'
})
const storyId = computed(() =>
  typeof route.query.story === 'string' ? route.query.story : undefined,
)

const { story, stories, activeStoryMeta, pending, error } = useCorpusLevel({
  language: () => String(route.params.lang),
  level,
  storyId,
})

const { session, timer, skippedKeys, isReady, type, peek, skip, restart } =
  usePracticeRun(story)

const canvasRef = useTemplateRef<InstanceType<typeof PracticeTranslationCanvas>>('canvas')

const accents = computed(() => story.value?.accents ?? [])
const showAccentBar = computed(() => strictAccents.value && accents.value.length > 0)
const levelLabel = computed(() => `${language.value?.name ?? ''} ${level.value}`)
const storyTitle = computed(() => activeStoryMeta.value?.title ?? '')
const hasFailed = computed(
  () => Boolean(error.value) || (!pending.value && !activeStoryMeta.value),
)
const canPause = computed(() => Boolean(story.value) && !session.isCompleted.value)
const progressPercent = computed(() => {
  if (session.isCompleted.value) return 100
  const total = story.value?.sentences.length ?? 0
  return total === 0 ? 0 : (session.sentenceIndex.value / total) * 100
})
const sentenceLabel = computed(() => {
  const total = story.value?.sentences.length ?? 0
  if (total === 0) return ''
  return `${Math.min(session.sentenceIndex.value + 1, total)} / ${total}`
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
const nextStoryPath = computed(() => {
  const position = stories.value.findIndex((item) => item.id === story.value?.id)
  const next = stories.value[position + 1]
  return next ? formatPracticePath(next.language, next.level, next.id) : ''
})

function insertAccent(char: string) {
  type(char)
  canvasRef.value?.focusInput()
}

function setStrictAccents(value: boolean) {
  void accountStore.updatePreferences({ strictAccents: value })
}

function setShowWordSlots(value: boolean) {
  void accountStore.updatePreferences({ showWordSlots: value })
}

watch(
  [isReady, session.isCompleted, dictionary.isOpen],
  async ([ready, completed, reading]) => {
    await nextTick()
    if (ready && !completed && !reading) canvasRef.value?.focusInput()
  },
)

watch(session.isCompleted, (completed) => {
  if (completed) window.scrollTo({ top: 0 })
})

useSeoMeta({
  title: () => storyTitle.value || `Practice ${levelLabel.value}`,
  description: () =>
    activeStoryMeta.value?.summary || `Translate ${levelLabel.value} stories word by word.`,
})
</script>

<template>
  <PracticeHeader
    :title="storyTitle"
    :level-label="levelLabel"
    :formatted-duration="formattedDuration"
    :progress-percent="progressPercent"
    :sentence-label="sentenceLabel"
    :can-pause="canPause"
    @paused="timer.pause"
  />

  <main
    id="main-content"
    class="mx-auto flex w-full max-w-5xl flex-1 flex-col px-5 py-8 sm:px-8"
  >
    <section v-if="hasFailed" class="flex flex-col items-start gap-4">
      <h2 class="text-2xl font-semibold">This story did not load</h2>
      <p class="text-(--ink-secondary)">Check your connection, then pick a story again.</p>
      <UiButton variant="primary" to="/practice">Back to stories</UiButton>
    </section>

    <p v-else-if="!story" class="text-(--ink-secondary)" role="status">Opening story…</p>

    <StorySummary
      v-else-if="session.isCompleted.value"
      :story="story"
      :formatted-duration="formattedDuration"
      :words-per-minute="wordsPerMinute"
      :accuracy-percent="accuracyPercent"
      :skipped-keys="skippedKeys"
      :skipped-records="session.skippedRecords.value"
      :next-story-path="nextStoryPath"
      @restarted="restart"
    />

    <template v-else>
      <div class="my-auto flex flex-col gap-8 pb-8">
        <PracticeSourceStoryPane
          :sentences="story.sentences"
          :active-sentence-index="session.sentenceIndex.value"
          :language-code="story.language"
        />

        <PracticeTranslationCanvas
          ref="canvas"
          :sentence-index="session.sentenceIndex.value"
          :word-index="session.wordIndex.value"
          :tokens="session.activeSentence.value?.tokens ?? []"
          :completed-keys="session.completedKeys.value"
          :skipped-keys="skippedKeys"
          :current-input="session.currentInput.value"
          :is-current-word-complete="session.isWordComplete.value"
          :has-typo-flash="session.hasTypoFlash.value"
          :show-word-slots="showWordSlots"
          :is-paused="timer.isPaused.value"
          :language-label="story.languageLabel"
          :language-code="story.language"
          :dir="story.dir"
          @typed="type"
          @backspaced="session.backspace"
          @skipped="skip"
          @peeked="peek"
          @paused="timer.pause"
        />

        <PracticeAccentBar
          v-if="showAccentBar"
          :characters="accents"
          :label="`${story.languageLabel} special characters`"
          @inserted="insertAccent"
        />
      </div>

      <div class="flex justify-between gap-3 border-t-2 border-(--border-subtle) pt-5">
        <UiButton @mousedown.prevent @click="skip">
          <span>Skip word</span>
          <UiKeyHint>Tab</UiKeyHint>
        </UiButton>
        <UiButton @mousedown.prevent @click="peek">
          <span>Show letter</span>
          <UiKeyHint>Alt</UiKeyHint>
        </UiButton>
      </div>
    </template>
  </main>

  <PracticePauseDialog
    v-model:open="timer.isPaused.value"
    :strict-accents="strictAccents"
    :show-word-slots="showWordSlots"
    :has-accents="accents.length > 0"
    :story-title="storyTitle"
    @update:strict-accents="setStrictAccents"
    @update:show-word-slots="setShowWordSlots"
    @restarted="restart"
  />
</template>
