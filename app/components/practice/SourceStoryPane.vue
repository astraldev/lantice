<script setup lang="ts">
import { computed } from 'vue'
import type { AlignedSentence } from '~~/shared/types/corpus'

export interface SourceStoryPaneProps {
  /** Story sentences in reading order. */
  sentences: AlignedSentence[]
  /** Zero-based index of the sentence currently being translated. */
  activeSentenceIndex: number
  /** ISO 639-1 code of the translated text. */
  languageCode: string
}

const props = defineProps<SourceStoryPaneProps>()

const current = computed(() => props.sentences[props.activeSentenceIndex])
const previous = computed(() => props.sentences[props.activeSentenceIndex - 1])
</script>

<template>
  <div class="flex flex-col gap-6">
    <div v-if="previous" class="flex flex-col gap-0.5 text-(--ink-muted) italic">
      <p>{{ previous.sourceText }}</p>
      <p dir="auto" :lang="languageCode">{{ previous.targetText }}</p>
    </div>

    <div v-if="current" class="flex items-center gap-4 sm:gap-6">
      <UiIllustration
        name="reading"
        alt=""
        figure-class="mx-0 w-28 shrink-0 scale-125 sm:w-44"
      />
      <p
        class="relative flex-1 tile p-4 text-lg leading-snug font-medium before:absolute before:top-1/2 before:-left-1.5 before:size-4 before:-translate-y-1/2 before:rotate-45 before:bg-(--surface-subtle) sm:p-6 sm:text-2xl"
      >
        {{ current.sourceText }}
      </p>
    </div>
  </div>
</template>
