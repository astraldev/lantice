<script setup lang="ts">
import { cva } from 'class-variance-authority'
import { storeToRefs } from 'pinia'
import { computed, ref } from 'vue'

import { useCorpusLevel } from '~/composables/corpus/useCorpusLevel'
import { formatPracticePath } from '~/practice/route'
import { hasPlace, usePracticeHistoryStore } from '~/practice/stores/records/practice-history'
import { useSettingsStore } from '~/stores/profile/settings'

const nodeVariants = cva(
  'flex size-16 shrink-0 items-center justify-center rounded-full text-xl font-medium tabular-nums transition',
  {
    variants: {
      state: {
        selected: 'bg-(--accent-fill) text-(--accent-ink)',
        finished: 'bg-(--correct-soft) text-(--correct)',
        open: 'bg-(--surface-subtle) text-(--ink-secondary) group-hover:bg-(--border-subtle) group-active:bg-(--border-subtle)',
      },
    },
  },
)

const OFFSET_CLASSES = ['', 'sm:ml-10', 'sm:ml-16', 'sm:ml-10']

const router = useRouter()
const { course, language } = storeToRefs(useSettingsStore())
const historyStore = usePracticeHistoryStore()
const { isReady } = storeToRefs(historyStore)

const { stories, error } = useCorpusLevel(course)

const pickedId = ref('')

const hasStories = computed(() => isReady.value && stories.value.length > 0)
const lead = computed(() => {
  // A space keeps the height of the line, so nothing moves when the stories load.
  if (!hasStories.value) {
    return '\u00A0'
  }
  const finished = stories.value.filter((item) => isFinished(item.id)).length
  return `${language.value.name} ${course.value.level}, ${finished} of ${stories.value.length} finished`
})
const selected = computed(
  () =>
    stories.value.find((item) => item.id === pickedId.value) ??
    stories.value.find((item) => !isFinished(item.id)) ??
    stories.value[0],
)
const selectedSession = computed(
  () =>
    selected.value &&
    historyStore.findSession({
      storyId: selected.value.id,
      direction: course.value.direction,
    }),
)
/** An unfinished story goes on at once. Any other one opens its settings first. */
const startPath = computed(() => {
  const storyId = selected.value?.id
  return hasPlace(selectedSession.value)
    ? formatPracticePath({ ...course.value, storyId })
    : `/onboarding?step=5&story=${storyId}`
})
const nodes = computed(() =>
  stories.value.map((story, index) => {
    const isDone = isFinished(story.id)
    const isSelected = story.id === selected.value?.id
    return {
      id: story.id,
      title: story.title,
      language: story.language,
      number: index + 1,
      isDone,
      isSelected,
      offsetClass: OFFSET_CLASSES[index % OFFSET_CLASSES.length],
      nodeClass: nodeVariants({ state: readState(isSelected, isDone) }),
    }
  }),
)

function isFinished(storyId: string) {
  return historyStore.isFinished({ storyId, direction: course.value.direction })
}

/** Select a story, or start it when it is already selected. */
function pickStory(storyId: string) {
  if (storyId === selected.value?.id) {
    void router.push(startPath.value)
    return
  }
  pickedId.value = storyId
}

function readState(isSelected: boolean, isDone: boolean) {
  if (isSelected) {
    return 'selected'
  }
  return isDone ? 'finished' : 'open'
}
</script>

<template>
  <div class="flex flex-col gap-8">
    <SitePageHeader title="Stories" :lead="lead">
      <CourseDirectionPicker />
      <UiButton data-action="change-level" to="/onboarding?step=3">Change level</UiButton>
    </SitePageHeader>

    <p v-if="error" class="tile p-6" role="alert">
      Stories did not load. Check your connection and reload the page.
    </p>

    <div class="min-h-svh">
      <div
        v-if="hasStories"
        class="grid animate-appear items-start gap-10 md:grid-cols-2 lg:gap-16"
      >
        <CourseStoryPreview
          v-if="selected"
          :story="selected"
          :path="startPath"
          :direction="course.direction"
          :session="selectedSession"
          class="md:sticky md:top-8 md:order-2"
        />

        <ol data-stagger aria-label="Stories" class="flex flex-col gap-5">
          <li v-for="node in nodes" :key="node.id" :class="node.offsetClass">
            <button
              data-action="pick-story"
              :data-value="node.id"
              :data-finished="node.isDone || undefined"
              type="button"
              :aria-pressed="node.isSelected"
              class="group flex w-full items-center gap-4 rounded-full text-left transition"
              @click="pickStory(node.id)"
            >
              <span :class="node.nodeClass">
                <Icon
                  v-if="node.isDone"
                  name="lucide:check"
                  class="size-7"
                  aria-label="Finished"
                  :aria-hidden="false"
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
