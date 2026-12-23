<script setup lang="ts">
import { cva } from 'class-variance-authority'
import { cn } from 'cn'
import { storeToRefs } from 'pinia'
import { computed, ref } from 'vue'

import { useCorpusLevel } from '~/composables/useCorpus'
import { DEFAULT_COURSE, useAccountStore } from '~/stores/account'
import { usePracticeHistoryStore } from '~/stores/practiceHistory'
import { findSupportedLanguage, formatPracticePath } from '~/utils/practiceRoute'

const nodeVariants = cva(
  'flex size-16 shrink-0 items-center justify-center rounded-full border-2 text-xl font-medium tabular-nums transition-colors',
  {
    variants: {
      state: {
        finished: 'border-transparent bg-(--accent-primary-soft) text-(--accent-primary)',
        open: 'border-(--border-subtle) bg-(--surface-elevated) text-(--ink-secondary)',
      },
      selected: {
        true: 'border-(--accent-primary) bg-(--accent-primary-soft) text-(--accent-primary)',
        false: '',
      },
    },
  },
)

const OFFSET_CLASSES = ['', 'sm:ml-10', 'sm:ml-16', 'sm:ml-10'] as const

const { account } = storeToRefs(useAccountStore())
const { sessions, isReady } = storeToRefs(usePracticeHistoryStore())

const course = computed(() => account.value ?? DEFAULT_COURSE)
const { stories, error } = useCorpusLevel({
  language: () => course.value.targetLanguage,
  level: () => course.value.cefrLevel,
})

const pickedId = ref('')

const hasStories = computed(() => isReady.value && stories.value.length > 0)
const changePath = computed(() => `/onboarding?lang=${course.value.targetLanguage}&step=3`)
const lead = computed(() => {
  // Holds the line open so nothing moves when the stories arrive.
  if (!hasStories.value) return '\u00A0'
  const name = findSupportedLanguage(course.value.targetLanguage)?.name ?? ''
  const finished = stories.value.filter((item) => finishedIds.value.has(item.id)).length
  return `${name} ${course.value.cefrLevel}, ${finished} of ${stories.value.length} finished`
})
const finishedIds = computed(
  () =>
    new Set(
      sessions.value
        .filter((item) => item.completed || item.finishedOnce)
        .map((item) => item.storyId),
    ),
)
const selected = computed(
  () =>
    stories.value.find((item) => item.id === pickedId.value) ??
    stories.value.find((item) => !finishedIds.value.has(item.id)) ??
    stories.value[0],
)
const selectedSession = computed(() =>
  sessions.value.find((item) => item.storyId === selected.value?.id),
)
const selectedPath = computed(() => {
  const story = selected.value
  return story ? formatPracticePath(story.language, story.level, story.id) : ''
})
const actionLabel = computed(() => {
  if (selectedSession.value?.completed) return 'Play again'
  return selectedSession.value ? 'Continue' : 'Start story'
})
const sentenceText = computed(() => {
  const saved = selectedSession.value
  if (saved && !saved.completed) {
    return `You are on sentence ${saved.sentenceIndex + 1} of ${saved.sentenceCount}.`
  }
  return `${selected.value?.sentenceCount ?? 0} sentences, ${selected.value?.wordCount ?? 0} words.`
})
const nodes = computed(() =>
  stories.value.map((story, index) => {
    const isFinished = finishedIds.value.has(story.id)
    const isSelected = story.id === selected.value?.id
    return {
      id: story.id,
      title: story.title,
      language: story.language,
      number: index + 1,
      isFinished,
      isSelected,
      offsetClass: OFFSET_CLASSES[index % OFFSET_CLASSES.length],
      nodeClass: cn(
        nodeVariants({ state: isFinished ? 'finished' : 'open', selected: isSelected }),
      ),
    }
  }),
)

function pick(id: string) {
  pickedId.value = id
}
</script>

<template>
  <div class="flex flex-col gap-8">
    <SitePageHeader title="Stories" :lead="lead">
      <UiButton :to="changePath">Change level</UiButton>
    </SitePageHeader>

    <p v-if="error" class="panel p-6" role="alert">
      Stories did not load. Check your connection and reload the page.
    </p>

    <div class="min-h-dvh">
      <div v-if="hasStories" class="grid items-start gap-10 md:grid-cols-2 lg:gap-16">
        <section
          v-if="selected"
          aria-label="Selected story"
          class="flex flex-col items-start gap-4 panel p-6 sm:p-7 md:sticky md:top-8 md:order-2"
        >
          <UiIllustration
            light-src="/illustrations/reading-side-light.svg"
            dark-src="/illustrations/reading-side-dark.svg"
            alt=""
            preload
            figure-class="-my-8 max-w-80 max-md:hidden"
          />
          <h2
            class="text-2xl font-semibold tracking-tight text-balance sm:text-3xl"
            :lang="selected.language"
            :dir="selected.dir"
          >
            {{ selected.title }}
          </h2>
          <p class="leading-relaxed text-(--ink-secondary)">{{ selected.summary }}</p>
          <p>{{ sentenceText }}</p>
          <UiButton variant="primary" :to="selectedPath" button-class="w-full">
            {{ actionLabel }}
          </UiButton>
        </section>

        <ol aria-label="Stories" class="flex flex-col gap-5">
          <li v-for="node in nodes" :key="node.id" :class="node.offsetClass">
            <button
              type="button"
              :aria-pressed="node.isSelected"
              class="flex w-full cursor-pointer items-center gap-4 rounded-full text-left"
              @click="pick(node.id)"
            >
              <span :class="node.nodeClass">
                <Icon
                  v-if="node.isFinished"
                  name="lucide:check"
                  class="size-7"
                  aria-label="Finished"
                />
                <span v-else>{{ node.number }}</span>
              </span>
              <bdi class="font-medium" :lang="node.language">{{ node.title }}</bdi>
            </button>
          </li>
        </ol>
      </div>
    </div>
  </div>
</template>
