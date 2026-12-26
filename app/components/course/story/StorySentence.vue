<script setup lang="ts">
import { computed, shallowRef, watch } from 'vue'

import type { AlignedSentence, TextDirection } from '#shared/types/corpus'

export interface StorySentenceProps {
  /** Sentence to read. */
  sentence: AlignedSentence
  /** ISO 639-1 code of the language it is read in. */
  language: string
  /** Reading direction of that language. */
  dir: TextDirection
  /** The English of every sentence shows. */
  showsAll: boolean
}

const props = defineProps<StorySentenceProps>()

const isOpen = shallowRef(props.showsAll)

// A sentence stands out when it was opened on its own.
const sentenceClass = computed(() =>
  isOpen.value && !props.showsAll ? 'bg-(--surface-subtle)' : '',
)

watch(
  () => props.showsAll,
  (showsAll) => {
    isOpen.value = showsAll
  },
)
</script>

<template>
  <li :class="sentenceClass" class="rounded-2xl transition-colors">
    <button
      data-action="show-sentence-english"
      :data-value="sentence.index"
      type="button"
      :aria-expanded="isOpen"
      :lang="language"
      :dir="dir"
      class="w-full cursor-pointer rounded-2xl px-4 py-2.5 text-start text-xl leading-relaxed"
      @click="isOpen = !isOpen"
    >
      {{ sentence.targetText }}
    </button>
    <UiExpand>
      <p
        v-show="isOpen"
        data-view="sentence-english"
        class="-mt-1.5 px-4 pb-2.5 text-(--ink-secondary) italic"
        lang="en"
        dir="ltr"
      >
        {{ sentence.sourceText }}
      </p>
    </UiExpand>
  </li>
</template>
