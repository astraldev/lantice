<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed } from 'vue'

import type { StoryListItem } from '#shared/types/corpus'
import { storyPaths } from '~/practice/routes/story-paths'
import { useStartPath } from '~/practice/routes/useStartPath'
import { hasPlace, usePracticeHistoryStore } from '~/practice/stores/records/practice-history'
import { useSettingsStore } from '~/stores/profile/settings'

export interface StoryPreviewProps {
  /** Story to show. */
  story: StoryListItem
}

const props = defineProps<StoryPreviewProps>()

const { course } = storeToRefs(useSettingsStore())
const historyStore = usePracticeHistoryStore()
const startPath = useStartPath(() => props.story)
const readPath = computed(() =>
  storyPaths.reading({ ...props.story, storyId: props.story.id }),
)

const session = computed(() =>
  historyStore.findSession({ storyId: props.story.id, direction: course.value.direction }),
)
// The summary and word count in the data describe the `from-english` direction.
const isFromEnglish = computed(() => course.value.direction === 'from-english')
const actionLabel = computed(() => {
  if (session.value?.completed) {
    return 'Play again'
  }
  return hasPlace(session.value) ? 'Continue' : 'Start story'
})
const progressText = computed(() => {
  const saved = session.value
  if (hasPlace(saved)) {
    return `You are on sentence ${saved.sentenceIndex + 1} of ${saved.sentenceCount}.`
  }
  return isFromEnglish.value
    ? `${props.story.sentenceCount} sentences, ${props.story.wordCount} words.`
    : `${props.story.sentenceCount} sentences.`
})
</script>

<template>
  <section
    data-view="story-preview"
    aria-label="Selected story"
    class="flex flex-col items-start gap-4 max-md:text-sm"
  >
    <UiIllustration
      name="reading-side"
      alt=""
      has-backdrop
      figure-class="-mt-8 -mb-4 max-w-96 max-md:hidden"
    />
    <div :key="story.id" class="flex animate-appear flex-col gap-1">
      <h2
        class="text-3xl font-semibold tracking-tight text-balance max-md:hidden"
        :lang="story.language"
        :dir="story.dir"
      >
        {{ story.title }}
      </h2>
      <p v-if="isFromEnglish" class="leading-relaxed text-(--ink-secondary) italic">
        {{ story.summary }}
      </p>
      <p class="md:mt-3">{{ progressText }}</p>
    </div>
    <div class="grid w-full grid-cols-2 gap-3">
      <UiButton
        data-action="open-story"
        variant="primary"
        :to="startPath"
        button-class="max-md:text-sm"
        >{{ actionLabel }}</UiButton
      >
      <UiButton data-action="read-story" :to="readPath" button-class="max-md:text-sm"
        >Read</UiButton
      >
    </div>
  </section>
</template>
