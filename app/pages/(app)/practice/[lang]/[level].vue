<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed, watch } from 'vue'

import { CEFR_LEVELS } from '#shared/data/cefr-levels'
import { ENGLISH } from '#shared/data/languages'
import { useStory } from '~/composables/corpus/useStory'
import { usePageQuery } from '~/composables/page/usePageQuery'
import { usePageSeo } from '~/composables/page/usePageSeo'
import { formatPracticePath, readDirection } from '~/practice/route'
import { usePracticeHistoryStore } from '~/practice/stores/records/practice-history'
import { useRestsStore } from '~/practice/stores/session/rests'
import { useSessionStore } from '~/practice/stores/session/session'
import { useTimerStore } from '~/practice/stores/session/timer'
import { useTypingStore } from '~/practice/stores/typing'
import { useSessionText } from '~/practice/typing/useSessionText'
import { useSettingsStore } from '~/stores/profile/settings'
import { findSupportedLanguage } from '~/utils/languages'

definePageMeta({
  layout: 'practice',
  validate(route) {
    const hasLanguage = findSupportedLanguage(String(route.params.lang)) !== undefined
    return (
      hasLanguage &&
      CEFR_LEVELS.some((entry) => entry.code === String(route.params.level).toUpperCase())
    )
  },
})

const route = useRoute()
const { readQuery } = usePageQuery()

const settings = useSettingsStore()
const historyStore = usePracticeHistoryStore()
const rests = useRestsStore()
const session = useSessionStore()
const timer = useTimerStore()
const typing = useTypingStore('session')
const { stage, isTyping } = storeToRefs(session)
const { story } = storeToRefs(typing)

const language = computed(() => findSupportedLanguage(String(route.params.lang)))
const levelDetails = computed(() =>
  CEFR_LEVELS.find((entry) => entry.code === String(route.params.level).toUpperCase()),
)
const level = computed(() => levelDetails.value?.code ?? 'A1')
const direction = computed(() => readDirection(readQuery('to')))

const {
  stories,
  details,
  story: loadedStory,
  hasFailed,
} = useStory(() => ({
  language: String(route.params.lang),
  level: level.value,
  direction: direction.value,
  storyId: readQuery('story'),
}))

const languageName = computed(() => language.value?.name ?? '')
const typedName = computed(() =>
  direction.value === 'to-english' ? ENGLISH.name : languageName.value,
)

const hasAccents = computed(
  () => direction.value === 'from-english' && Boolean(language.value?.accents.length),
)

const storyTitle = computed(() => details.value?.title ?? '')
const levelLabel = computed(() => `${languageName.value} ${level.value}`)

const formattedDuration = computed(() =>
  settings.showTimer ? timer.formattedDuration : undefined,
)
const reportPlace = computed(() => ({
  storyId: story.value?.id ?? '',
  direction: direction.value,
  sentence: typing.core.sentenceIndex,
  word: typing.core.place.wordIndex,
  expected: typing.core.activeTokens[typing.core.wordIndex]?.text ?? '',
  typed: typing.core.letters.typed,
}))

const nextStoryPath = computed(() => {
  const position = stories.value.findIndex((item) => item.id === details.value?.id)
  const next = stories.value[position + 1]
  return next
    ? formatPracticePath({
        language: next.language,
        level: next.level,
        storyId: next.id,
        direction: direction.value,
      })
    : ''
})

const isLevelFinished = computed(() =>
  stories.value.every(
    (item) =>
      item.id === details.value?.id ||
      historyStore.isFinished({ storyId: item.id, direction: direction.value }),
  ),
)

// The next story has the same path, so the router does not scroll back to the top.
watch([story, stage], () => window.scrollTo({ top: 0 }), { flush: 'post' })

useSessionText(loadedStory)

usePageSeo({
  title: `${levelLabel.value} stories`,
  description: `Translate short ${languageName.value} stories word by word. ${levelDetails.value?.summary ?? ''}`,
})
</script>

<template>
  <PracticeScreen :is-typing="isTyping">
    <template #header>
      <SiteHeader v-if="stage === 'finished'" />
      <PracticeHeader
        v-else
        :title="storyTitle"
        :level-label="levelLabel"
        :formatted-duration="formattedDuration"
        :can-pause="isTyping"
        @paused="timer.pause"
      />
    </template>

    <template #default>
      <section
        v-if="hasFailed"
        data-view="story-error"
        class="flex flex-col items-start gap-4"
      >
        <h2 class="text-2xl font-semibold">This story did not load</h2>
        <p class="text-(--ink-secondary)">
          It may have been removed. Pick another one, or check your connection.
        </p>
        <UiButton data-action="back-to-stories" variant="primary" to="/practice"
          >Back to stories</UiButton
        >
      </section>

      <p v-else-if="!story" class="text-(--ink-secondary)" role="status">Opening story…</p>

      <PracticePartBreak
        v-else-if="stage === 'resting'"
        :story-title="storyTitle"
        :finished-part="rests.finishedPartCount"
        :part-count="rests.partCount"
        @continued="rests.goOn"
      />

      <PracticeStorySummary
        v-else-if="stage === 'finished'"
        :story="story"
        :language-name="typedName"
        :level-label="levelLabel"
        :is-level-finished="isLevelFinished"
        :next-story-path="nextStoryPath"
      />

      <PracticeTypingStage v-else :text="story">
        <template #tools>
          <PracticeReportDialog :place="reportPlace" />
        </template>
      </PracticeTypingStage>
    </template>

    <template #overlays>
      <SiteUpdateToast v-if="stage === 'finished'" />
      <PracticePauseDialog
        v-model:open="timer.isPaused"
        :has-accents="hasAccents"
        :story-title="storyTitle"
        @restarted="typing.restart"
      />
    </template>
  </PracticeScreen>
</template>
