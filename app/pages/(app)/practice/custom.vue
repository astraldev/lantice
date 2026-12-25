<script setup lang="ts">
import { until } from '@vueuse/core'
import { shuffle } from 'es-toolkit'
import { storeToRefs } from 'pinia'
import { computed } from 'vue'

import type { PlayableText, Story, StoryListItem } from '#shared/types/corpus'
import { orientStory } from '#shared/utils/orient-story'
import { formatLevelPath } from '~/composables/corpus/useCorpusLevel'
import { usePageSeo } from '~/composables/page/usePageSeo'
import { useBrowserData } from '~/composables/useBrowserData'
import { fitSentenceCount } from '~/practice/custom-round'
import { useSessionStore } from '~/practice/stores/session/session'
import { useTimerStore } from '~/practice/stores/session/timer'
import { useTypingStore } from '~/practice/stores/typing'
import { useSessionText } from '~/practice/typing/useSessionText'
import { useTypingStats } from '~/practice/useTypingStats'
import { useSettingsStore } from '~/stores/profile/settings'

definePageMeta({ layout: 'practice' })

const { customSentenceCounts } = useAppConfig().story
const settings = useSettingsStore()
const session = useSessionStore()
const timer = useTimerStore()
const typing = useTypingStore('session')
const { text } = storeToRefs(typing)

const { stats } = useTypingStats()

const {
  data: round,
  error,
  refresh,
} = useBrowserData('custom-round', loadRound, { holdsFirstPage: true })

const levelLabel = computed(() => `${settings.language.name} ${settings.course.level}`)

const formattedDuration = computed(() =>
  settings.showTimer ? timer.formattedDuration : undefined,
)

const hasAccents = computed(
  () => settings.course.direction === 'from-english' && settings.language.accents.length > 0,
)

async function loadRound(): Promise<PlayableText> {
  await until(() => settings.isCourseReady).toBe(true)
  const { course, practice } = settings
  const path = formatLevelPath(course)

  const list = shuffle(await $fetch<StoryListItem[]>(`${path}/index.json`))
  const sentenceCount = fitSentenceCount({
    ...practice,
    stories: list,
    offered: customSentenceCounts,
  })
  const picked =
    practice.order === 'story'
      ? list.filter((item) => item.sentenceCount >= sentenceCount).slice(0, 1)
      : list
  const stories = await Promise.all(
    picked.map(async (item) =>
      orientStory(await $fetch<Story>(`${path}/${item.id}.json`), course.direction),
    ),
  )
  const [first] = stories
  if (!first) {
    throw new Error(`No stories in ${path}`)
  }

  const inOrder = stories.flatMap((story) => story.sentences)
  const sentences = practice.order === 'mixed' ? shuffle(inOrder) : inOrder
  return {
    language: first.language,
    read: first.read,
    typed: first.typed,
    sentences: sentences
      .slice(0, sentenceCount)
      .map((sentence, index) => ({ ...sentence, index })),
  }
}

useSessionText(round, { hasClock: true })

usePageSeo({
  title: 'Custom practice',
  description: 'Translate 5 to 50 sentences from short stories, mixed or in order.',
})
</script>

<template>
  <PracticeScreen :is-typing="session.isTyping">
    <template #header>
      <SiteHeader v-if="session.stage === 'finished'" />
      <PracticeHeader
        v-else
        title="Custom practice"
        :level-label="levelLabel"
        :formatted-duration="formattedDuration"
        :can-pause="session.isTyping"
        @paused="timer.pause"
      />
    </template>

    <template #default>
      <p v-if="error" data-view="round-error" role="alert">
        The sentences did not load. Check your connection and reload the page.
      </p>

      <p v-else-if="!text" class="text-(--ink-secondary)" role="status">
        Opening your sentences…
      </p>

      <section
        v-else-if="session.stage === 'finished'"
        data-view="round-summary"
        aria-label="Round finished"
        class="my-auto flex flex-col gap-10 py-8"
      >
        <h2 class="text-4xl font-semibold tracking-tight sm:text-6xl">
          {{ text.sentences.length }} sentences done!
        </h2>
        <UiStatList
          :stats="stats"
          is-ready
          class="grid-cols-2 gap-x-6 gap-y-8 tile p-6 sm:grid-cols-4 sm:p-8"
        />
        <div class="flex flex-wrap gap-3">
          <UiButton data-action="practice-more" variant="primary" @click="() => refresh()"
            >Practice more</UiButton
          >
          <UiButton data-action="change-round" to="/onboarding?step=5"
            >Change settings</UiButton
          >
        </div>
      </section>

      <PracticeTypingStage v-else :text="text" />
    </template>

    <template #overlays>
      <SiteUpdateToast v-if="session.stage === 'finished'" />
      <PracticePauseDialog
        v-model:open="timer.isPaused"
        :has-accents="hasAccents"
        text-title="Custom practice"
        @restarted="typing.restart"
      />
    </template>
  </PracticeScreen>
</template>
