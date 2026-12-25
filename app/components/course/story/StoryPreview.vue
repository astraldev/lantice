<script setup lang="ts">
import { computed } from 'vue'

import type { StoryDirection, StoryListItem } from '#shared/types/corpus'
import { hasPlace } from '~/practice/stores/records/practice-history'
import { useSettingsStore } from '~/stores/profile/settings'
import type { PracticeSessionRecord } from '~/utils/storage/profile/profile-schema'

export interface StoryPreviewProps {
  /** Story to show. */
  story: StoryListItem
  /** Page that starts the story. */
  path: string
  /** Side of the story to type. */
  direction: StoryDirection
  /** Saved progress of the story. @default undefined */
  session?: PracticeSessionRecord
}

const props = withDefaults(defineProps<StoryPreviewProps>(), { session: undefined })

const settings = useSettingsStore()

// The summary and word count in the data describe the `from-english` direction.
const isFromEnglish = computed(() => props.direction === 'from-english')
const actionLabel = computed(() => {
  if (props.session?.completed) {
    return 'Play again'
  }
  return hasPlace(props.session) ? 'Continue' : 'Start story'
})
const progressText = computed(() => {
  const { session, story } = props
  if (hasPlace(session)) {
    return `You are on sentence ${session.sentenceIndex + 1} of ${session.sentenceCount}.`
  }
  return isFromEnglish.value
    ? `${story.sentenceCount} sentences, ${story.wordCount} words.`
    : `${story.sentenceCount} sentences.`
})
</script>

<template>
  <section
    data-view="story-preview"
    aria-label="Selected story"
    class="flex flex-col items-start gap-4"
  >
    <UiIllustration
      name="reading-side"
      alt=""
      has-backdrop
      figure-class="-mt-8 -mb-4 max-w-96 max-md:hidden"
    />
    <div :key="story.id" class="flex animate-appear flex-col gap-1">
      <h2
        class="text-2xl font-semibold tracking-tight text-balance sm:text-3xl"
        :lang="story.language"
        :dir="story.dir"
      >
        {{ story.title }}
      </h2>
      <p v-if="isFromEnglish" class="leading-relaxed text-(--ink-secondary) italic">
        {{ story.summary }}
      </p>
    </div>
    <p>{{ progressText }}</p>
    <div class="flex w-full gap-3 max-sm:flex-col">
      <UiButton
        data-action="open-story"
        variant="primary"
        :to="path"
        button-class="sm:flex-1"
        >{{ actionLabel }}</UiButton
      >
      <UiButton
        data-action="open-custom-practice"
        to="/onboarding?step=5"
        @click="settings.practice.kind = 'custom'"
        >Custom practice</UiButton
      >
    </div>
  </section>
</template>
