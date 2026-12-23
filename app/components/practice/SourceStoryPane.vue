<script setup lang="ts">
import { cva } from 'class-variance-authority'
import { computed } from 'vue'
import type { AlignedSentence } from '~~/shared/types/corpus'

const sentenceVariants = cva('transition-colors', {
  variants: {
    state: {
      current: 'text-(--ink-primary)',
      done: 'text-(--ink-secondary)',
      upcoming: 'text-(--ink-muted)',
    },
  },
})

interface SentenceView {
  index: number
  text: string
  itemClass: string
  ariaCurrent: 'step' | undefined
}

export interface SourceStoryPaneProps {
  /** Story sentences to display in reading context. */
  sentences: AlignedSentence[]
  /** Zero-based index of the sentence currently being translated. */
  activeSentenceIndex: number
}

const props = defineProps<SourceStoryPaneProps>()

const sentenceItems = computed<SentenceView[]>(() =>
  props.sentences.map((sentence) => {
    const state = resolveSentenceState(sentence.index, props.activeSentenceIndex)

    return {
      index: sentence.index,
      text: sentence.sourceText,
      ariaCurrent: state === 'current' ? 'step' : undefined,
      itemClass: sentenceVariants({ state }),
    }
  }),
)

function resolveSentenceState(
  sentenceIndex: number,
  activeIndex: number,
): 'current' | 'done' | 'upcoming' {
  if (sentenceIndex === activeIndex) return 'current'
  if (sentenceIndex < activeIndex) return 'done'
  return 'upcoming'
}
</script>

<template>
  <section
    aria-label="Source story"
    class="rounded-xl border border-(--border-subtle) bg-(--surface-elevated) p-5 sm:p-6"
  >
    <p class="max-w-[64ch] text-xl leading-[1.65] sm:text-2xl">
      <span
        v-for="item in sentenceItems"
        :key="item.index"
        :class="item.itemClass"
        :aria-current="item.ariaCurrent"
      >
        {{ item.text }}
        <span> </span>
      </span>
    </p>
  </section>
</template>
