<script setup lang="ts">
import { cva } from 'class-variance-authority'
import { computed } from 'vue'

const wordVariants = cva('min-h-11 w-full rounded-xl px-3 text-start transition', {
  variants: {
    selected: {
      true: 'bg-(--accent-soft) text-(--accent)',
      false: 'hover:bg-(--surface-subtle) active:bg-(--surface-subtle)',
    },
  },
})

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
    return { word, isSelected, buttonClass: wordVariants({ selected: isSelected }) }
  }),
)
</script>

<template>
  <ul aria-label="Words" class="-mx-3 grid animate-appear grid-cols-2">
    <li v-for="item in items" :key="item.word">
      <button
        data-action="pick-word"
        :data-value="item.word"
        type="button"
        :aria-pressed="item.isSelected"
        :class="item.buttonClass"
        @click="emit('picked', item.word)"
      >
        {{ item.word }}
      </button>
    </li>
  </ul>
</template>
