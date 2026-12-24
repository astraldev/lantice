<script setup lang="ts">
import { cva } from 'class-variance-authority'
import { computed } from 'vue'

const letterVariants = cva('min-h-11 min-w-11 rounded-xl px-2 transition-colors', {
  variants: {
    selected: {
      true: 'bg-(--accent-soft) text-(--accent)',
      false: 'text-(--ink-secondary) hover:text-(--ink-primary)',
    },
  },
})

export interface LetterPickerProps {
  /** Letters that words start with, in order. */
  letters: string[]
  /** Letter being browsed, or an empty string for none. */
  selected: string
}

const emit = defineEmits<{
  picked: [letter: string]
}>()

const props = defineProps<LetterPickerProps>()

const items = computed(() =>
  props.letters.map((letter) => {
    const isSelected = letter === props.selected
    return { letter, isSelected, buttonClass: letterVariants({ selected: isSelected }) }
  }),
)
</script>

<template>
  <div role="group" aria-label="Letters" class="-mx-2 flex min-h-22 flex-wrap content-start">
    <button
      v-for="item in items"
      :key="item.letter"
      data-action="pick-letter"
      :data-value="item.letter"
      type="button"
      :aria-pressed="item.isSelected"
      :class="item.buttonClass"
      @click="emit('picked', item.letter)"
    >
      {{ item.letter }}
    </button>
  </div>
</template>
