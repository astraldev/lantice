<script setup lang="ts">
import { cva } from 'class-variance-authority'
import { cn } from 'cn'
import { storeToRefs } from 'pinia'
import { computed, ref } from 'vue'

import { useCorpusLevel } from '~/composables/useCorpus'
import { useCourseStore } from '~/stores/practice/course'
import { usePracticeHistoryStore } from '~/stores/practice/practice-history'
import { formatPracticePath } from '~/utils/practice/route'

const nodeVariants = cva(
  'flex size-16 shrink-0 items-center justify-center rounded-full text-xl font-medium tabular-nums transition-colors',
  {
    variants: {
      state: {
        finished: 'bg-(--correct-soft) text-(--correct)',
        open: 'bg-(--surface-subtle) text-(--ink-secondary)',
      },
      selected: {
        true: 'bg-(--accent-soft) text-(--accent)',
        false: '',
      },
    },
  },
)

const OFFSET_CLASSES = ['', 'sm:ml-10', 'sm:ml-16', 'sm:ml-10'] as const

const { course, language } = storeToRefs(useCourseStore())
const { sessions, finishedIds, isReady } = storeToRefs(usePracticeHistoryStore())

const { stories, error } = useCorpusLevel({
  language: () => language.value.code,
  level: () => course.value.level,
})

const pickedId = ref('')

const hasStories = computed(() => isReady.value && stories.value.length > 0)
const lead = computed(() => {
  // Holds the line open so nothing moves when the stories arrive.
  if (!hasStories.value) {
    return '\u00A0'
  }
  const finished = stories.value.filter((item) => finishedIds.value.has(item.id)).length
  return `${language.value.name} ${course.value.level}, ${finished} of ${stories.value.length} finished`
})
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
  if (selectedSession.value?.completed) {
    return 'Play again'
  }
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
      <UiButton to="/onboarding?step=3">Change level</UiButton>
    </SitePageHeader>

    <p v-if="error" class="tile p-6" role="alert">
      Stories did not load. Check your connection and reload the page.
    </p>

    <div class="min-h-dvh">
      <div
        v-if="hasStories"
        class="grid animate-appear items-start gap-10 md:grid-cols-2 lg:gap-16"
      >
        <section
          v-if="selected"
          aria-label="Selected story"
          class="flex flex-col items-start gap-4 md:sticky md:top-8 md:order-2"
        >
          <UiIllustration
            name="reading-side"
            alt=""
            has-backdrop
            figure-class="-mt-8 -mb-4 max-w-96 max-md:hidden"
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
              class="flex w-full items-center gap-4 rounded-full text-left"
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
      <div v-else-if="!error" class="grid items-start gap-10 md:grid-cols-2 lg:gap-16">
        <UiSkeleton
          :count="6"
          shape-class="size-16 rounded-full"
          class="flex flex-col gap-5"
        />
        <UiSkeleton :count="1" shape-class="h-96 rounded-3xl" class="max-md:hidden" />
      </div>
    </div>
  </div>
</template>
