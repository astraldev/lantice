<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed, watch } from 'vue'

import { CEFR_LEVELS } from '#shared/data/cefr-levels'
import { ENGLISH } from '#shared/data/languages'
import { useStory } from '~/composables/corpus/useStory'
import { useLanguageNotice } from '~/composables/course/useLanguageNotice'
import { usePageSeo } from '~/composables/page/usePageSeo'
import { readLevel, storyPaths } from '~/practice/routes/story-paths'
import { useStoryAddress } from '~/practice/routes/useStoryAddress'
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
    return hasLanguage && readLevel(String(route.params.level)) !== undefined
  },
})

const { address } = useStoryAddress()

const settings = useSettingsStore()
const historyStore = usePracticeHistoryStore()
const rests = useRestsStore()
const session = useSessionStore()
const timer = useTimerStore()
const typing = useTypingStore('session')
const { stage, isTyping } = storeToRefs(session)
const { story } = storeToRefs(typing)

const language = computed(() => findSupportedLanguage(address.value.language))
const level = computed(() => address.value.level)
const levelDetails = computed(() => CEFR_LEVELS.find((entry) => entry.code === level.value))
const direction = computed(() => address.value.direction)

const { stories, details, story: loadedStory, hasFailed } = useStory(address)

/** An address names a side only for typing English. */
const linkedDirection = computed(() =>
  direction.value === 'to-english' ? direction.value : undefined,
)
const { needsNotice, allowStoryLanguage, practiceStoryLanguage } = useLanguageNotice(
  () => details.value && { ...details.value, direction: linkedDirection.value },
)
/** The notice asks before the story opens, and never interrupts typing. */
const showsNotice = computed(() => needsNotice.value && !story.value)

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
    ? storyPaths.typing({ ...next, storyId: next.id, direction: direction.value })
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

useSessionText(computed(() => (showsNotice.value ? null : loadedStory.value)))

usePageSeo({
  title: `${levelLabel.value} stories`,
  description: `Translate short ${languageName.value} stories word by word. ${levelDetails.value?.summary ?? ''}`,
})
</script>

<template>
  <PracticeScreen :is-typing="isTyping">
    <template #header>
      <SiteHeader v-if="showsNotice || stage === 'finished'" />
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

      <CourseLanguageNotice
        v-else-if="details && showsNotice"
        :story="details"
        @kept="allowStoryLanguage"
        @switched="practiceStoryLanguage"
      />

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
        :text-title="storyTitle"
        @restarted="typing.restart"
      />
    </template>
  </PracticeScreen>
</template>
