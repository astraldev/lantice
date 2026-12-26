<script setup lang="ts">
import { useMediaQuery, useTimeoutFn, whenever } from '@vueuse/core'
import { cva } from 'class-variance-authority'
import { storeToRefs } from 'pinia'
import { computed, shallowRef, useTemplateRef } from 'vue'

import { useCorpusLevel } from '~/composables/corpus/useCorpusLevel'
import { usePageQuery } from '~/composables/page/usePageQuery'
import { useSoftScroll } from '~/composables/page/useSoftScroll'
import { usePracticeHistoryStore } from '~/practice/stores/records/practice-history'
import { useStartPath } from '~/practice/useStartPath'
import { useFirstLoadStore } from '~/stores/first-load'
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
const { readQuery } = usePageQuery()
const { course, language, practice } = storeToRefs(useSettingsStore())
const historyStore = usePracticeHistoryStore()
const { isReady } = storeToRefs(historyStore)
const firstLoad = useFirstLoadStore()
const { hasInteracted, showElement } = useSoftScroll()

const { stories, error } = useCorpusLevel(course)

const isNarrow = useMediaQuery('(width < 48rem)')

const listRef = useTemplateRef('list')
/** On phones the selected story opens inside the list, and a tap closes it. */
const isClosed = shallowRef(false)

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
    stories.value.find((item) => item.id === readQuery('story')) ??
    stories.value.find((item) => !isFinished(item.id)) ??
    stories.value[0],
)
const startPath = useStartPath(() => selected.value?.id ?? '')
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
      isOpen: isNarrow.value ? isSelected && !isClosed.value : undefined,
      offsetClass: OFFSET_CLASSES[index % OFFSET_CLASSES.length],
      nodeClass: nodeVariants({ state: readState(isSelected, isDone) }),
    }
  }),
)

function isFinished(storyId: string) {
  return historyStore.isFinished({ storyId, direction: course.value.direction })
}

/**
 * Select a story. A second tap starts it, or closes it on phones. The URL names the story, so
 * coming back to this page opens it again.
 */
async function pickStory(storyId: string) {
  const isSelected = storyId === selected.value?.id
  if (isSelected && !isNarrow.value) {
    await router.push(startPath.value)
    return
  }

  await router.replace({ query: { story: storyId } })
  isClosed.value = isSelected && !isClosed.value
}

/** Scroll until the open story shows, in the middle of the screen when `isCentered`. */
function showOpenStory(isCentered = false) {
  const item = listRef.value?.children[nodes.value.findIndex((node) => node.isOpen)]
  if (item) {
    showElement(item, isCentered)
  }
}

function readState(isSelected: boolean, isDone: boolean) {
  if (isSelected) {
    return 'selected'
  }
  return isDone ? 'finished' : 'open'
}

/** On phones the next story can be far down the list, so the page moves to it. */
const { start: startScroll } = useTimeoutFn(
  () => {
    // A page opened with the back button already has its old scroll position.
    if (!hasInteracted.value && window.scrollY === 0) {
      showOpenStory(true)
    }
  },
  350,
  { immediate: false },
)

whenever(() => firstLoad.isDone && hasStories.value, startScroll, { immediate: true })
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
        class="grid animate-appear items-start gap-8 md:grid-cols-2 md:gap-10 lg:gap-16"
      >
        <div class="flex flex-col gap-6 md:sticky md:top-8 md:order-2">
          <CourseStoryPreview v-if="selected && !isNarrow" :story="selected" />
          <UiChoiceCard
            data-action="open-custom-practice"
            is-selected
            to="/onboarding?step=5"
            @click="practice.kind = 'custom'"
          >
            <span class="flex flex-col gap-0.5">
              <span class="font-medium">Custom practice</span>
              <span class="text-(--ink-secondary)">Choose how many sentences</span>
            </span>
            <Icon name="lucide:arrow-right" class="size-5 shrink-0" />
          </UiChoiceCard>
        </div>

        <ol ref="list" data-stagger aria-label="Stories" class="flex flex-col gap-5">
          <li v-for="node in nodes" :key="node.id" :class="node.offsetClass">
            <button
              data-action="pick-story"
              :data-value="node.id"
              :data-finished="node.isDone || undefined"
              type="button"
              :aria-pressed="node.isSelected"
              :aria-expanded="node.isOpen"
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
            <UiExpand @after-enter="showOpenStory()">
              <CourseStoryPreview
                v-if="selected && node.isOpen"
                :story="selected"
                class="mt-3 tile p-4"
              />
            </UiExpand>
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
