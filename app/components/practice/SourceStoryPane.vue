<script setup lang="ts">
import { computed } from 'vue'
import { STORY_LINE_MAX_CHARS } from '~~/shared/data/story-lines'
import type { PlayableStory } from '~~/shared/types/corpus'

export interface SourceStoryPaneProps {
  /** Story being translated. */
  story: PlayableStory
  /** Zero-based index of the sentence currently being translated. */
  activeSentenceIndex: number
  /** Fade the text out, because the sentence is finished. @default false */
  isLeaving?: boolean
}

const props = withDefaults(defineProps<SourceStoryPaneProps>(), {
  isLeaving: false,
})

const current = computed(() => props.story.sentences[props.activeSentenceIndex])
const previous = computed(() => props.story.sentences[props.activeSentenceIndex - 1])
const textClass = computed(() => (props.isLeaving ? 'opacity-0' : ''))
const isLong = computed(() => (current.value?.sourceText.length ?? 0) > STORY_LINE_MAX_CHARS)
</script>

<template>
  <div class="flex flex-col gap-6 compact:max-h-3/5 compact:min-h-0 compact:overflow-y-auto">
    <div
      v-if="previous"
      :class="textClass"
      class="flex flex-col gap-0.5 text-(--ink-muted) italic transition-opacity duration-300 compact:hidden"
    >
      <p :lang="story.read.language" :dir="story.read.dir">{{ previous.sourceText }}</p>
      <p :lang="story.typed.language" :dir="story.typed.dir">{{ previous.targetText }}</p>
    </div>

    <div
      v-if="current"
      class="group flex items-center gap-4 sm:gap-6"
      :data-long="isLong || undefined"
    >
      <UiIllustration
        name="reading"
        alt=""
        figure-class="mx-0 w-28 shrink-0 scale-125 compact:hidden max-sm:group-data-long:hidden sm:w-44"
      />
      <p
        data-view="read-sentence"
        class="relative flex-1 tile p-4 text-lg leading-snug font-medium before:absolute before:top-1/2 before:-left-1.5 before:size-4 before:-translate-y-1/2 before:rotate-45 before:bg-(--surface-subtle) max-sm:group-data-long:before:hidden sm:p-6 sm:text-2xl compact:px-4 compact:py-3 compact:text-base compact:before:hidden"
        :lang="story.read.language"
        :dir="story.read.dir"
      >
        <span class="transition-opacity duration-300" :class="textClass">{{
          current.sourceText
        }}</span>
      </p>
    </div>
  </div>
</template>
