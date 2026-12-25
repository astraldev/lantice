<script setup lang="ts">
import { computed } from 'vue'
import type { StoryDirection, StoryListItem } from '~~/shared/types/corpus'

import { useDictionary } from '~/composables/useDictionary'
import { useNewWords } from '~/composables/useNewWords'
import { formatPracticePath } from '~/utils/practice/route'
import type { PracticeSessionRecord } from '~/utils/storage/snapshot'

export interface StoryPreviewProps {
  /** Story to present. */
  story: StoryListItem
  /** Side of the story to type. */
  direction: StoryDirection
  /** Saved progress in the story. @default undefined */
  session?: PracticeSessionRecord
}

const props = withDefaults(defineProps<StoryPreviewProps>(), { session: undefined })

const dictionary = useDictionary()
const newWords = useNewWords(() => props.story)
const { newWordsShown } = useAppConfig().story
const shownNewWords = computed(() => newWords.value.slice(0, newWordsShown))
const moreNewWords = computed(() => newWords.value.length - shownNewWords.value.length)

const path = computed(() =>
  formatPracticePath({
    language: props.story.language,
    level: props.story.level,
    storyId: props.story.id,
    direction: props.direction,
  }),
)
// The summary and the word count are about the side that `from-english` types and reads.
const isFromEnglish = computed(() => props.direction === 'from-english')
const actionLabel = computed(() => {
  if (props.session?.completed) {
    return 'Play again'
  }
  return props.session ? 'Continue' : 'Start story'
})
const progressText = computed(() => {
  const { session, story } = props
  if (session && !session.completed) {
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
    <div
      v-if="newWords.length > 0"
      data-view="new-words"
      class="flex animate-appear flex-col gap-2"
    >
      <p class="text-sm text-(--ink-secondary)">New words in this story</p>
      <ul class="flex flex-wrap gap-2">
        <li v-for="word in shownNewWords" :key="word">
          <button
            data-action="open-new-word"
            :data-value="word"
            type="button"
            class="word-chip press font-medium text-(--accent)"
            :lang="story.language"
            @click="dictionary.open({ word, language: story.language })"
          >
            {{ word }}
          </button>
        </li>
        <li
          v-if="moreNewWords > 0"
          class="flex min-h-11 items-center px-1 text-(--ink-secondary)"
        >
          and {{ moreNewWords }} more
        </li>
      </ul>
    </div>
    <UiButton data-action="open-story" variant="primary" :to="path" button-class="w-full">{{
      actionLabel
    }}</UiButton>
  </section>
</template>
