<script setup lang="ts">
import { computed } from 'vue'
import type { PlayableStory } from '~~/shared/types/corpus'

export interface SourceStoryPaneProps {
  /** Story being translated. */
  story: PlayableStory
  /** Zero-based index of the sentence currently being translated. */
  activeSentenceIndex: number
}

const props = defineProps<SourceStoryPaneProps>()

const current = computed(() => props.story.sentences[props.activeSentenceIndex])
const previous = computed(() => props.story.sentences[props.activeSentenceIndex - 1])
</script>

<template>
  <!-- On a phone the story keeps its place above the words and scrolls on its own when long. -->
  <div class="flex flex-col gap-6 max-sm:max-h-3/5 max-sm:min-h-0 max-sm:overflow-y-auto">
    <div v-if="previous" class="hidden flex-col gap-0.5 text-(--ink-muted) italic sm:flex">
      <p :lang="story.read.language" :dir="story.read.dir">{{ previous.sourceText }}</p>
      <p :lang="story.typed.language" :dir="story.typed.dir">{{ previous.targetText }}</p>
    </div>

    <div v-if="current" class="flex items-center gap-6">
      <UiIllustration
        name="reading"
        alt=""
        figure-class="mx-0 w-44 shrink-0 scale-125 max-sm:hidden"
      />
      <p
        data-view="read-sentence"
        class="relative flex-1 tile px-4 py-3 text-base leading-snug font-medium before:absolute before:top-1/2 before:-left-1.5 before:size-4 before:-translate-y-1/2 before:rotate-45 before:bg-(--surface-subtle) max-sm:before:hidden sm:p-6 sm:text-2xl"
        :lang="story.read.language"
        :dir="story.read.dir"
      >
        {{ current.sourceText }}
      </p>
    </div>
  </div>
</template>
