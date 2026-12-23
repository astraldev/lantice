<script setup lang="ts">
import { cva } from 'class-variance-authority'
import { cn } from 'cn'
import { computed } from 'vue'

const cardVariants = cva('flex size-full gap-4 rounded-2xl transition-colors', {
  variants: {
    layout: {
      stacked: 'flex-col items-center justify-center px-3 py-7 text-center',
      cover: 'overflow-hidden',
      row: 'items-center justify-between p-4 text-left sm:px-5',
    },
    selected: {
      true: 'bg-(--accent-soft)',
      false: 'bg-(--surface-subtle) hover:bg-(--border-subtle)',
    },
  },
})

export interface ChoiceCardProps {
  /** Highlights the card and tells screen readers it is on. @default false */
  isSelected?: boolean
  /** Content centered under an emblem, filling the card, or side by side. @default 'row' */
  layout?: 'stacked' | 'cover' | 'row'
}

const props = withDefaults(defineProps<ChoiceCardProps>(), {
  isSelected: false,
  layout: 'row',
})

const cardClass = computed(() =>
  cn(cardVariants({ layout: props.layout, selected: props.isSelected })),
)
</script>

<template>
  <button type="button" :aria-pressed="isSelected" :class="cardClass">
    <slot />
  </button>
</template>
