<script setup lang="ts">
import { computed } from 'vue'

import type { WordChipState } from '~/components/dictionary/word/WordChip.vue'

export interface WordListProps {
  /** Words in alphabetical order. */
  words: string[]
  /** Word being read about, or an empty string for none. */
  selected: string
}

const emit = defineEmits<{
  picked: [word: string]
}>()

const props = defineProps<WordListProps>()

const items = computed(() =>
  props.words.map((word) => {
    const isSelected = word === props.selected
    const state: WordChipState = isSelected ? 'selected' : 'plain'
    return { word, isSelected, state }
  }),
)
</script>

<template>
  <ul aria-label="Words" class="flex animate-appear flex-wrap gap-2">
    <li v-for="item in items" :key="item.word">
      <DictionaryWordChip
        data-action="pick-word"
        :data-value="item.word"
        :aria-pressed="item.isSelected"
        :state="item.state"
        is-pressable
        class="press transition hover:border-current"
        @click="emit('picked', item.word)"
      >
        {{ item.word }}
      </DictionaryWordChip>
    </li>
  </ul>
</template>
