<script setup lang="ts">
import { cva } from 'class-variance-authority'
import { computed } from 'vue'

const cardVariants = cva(
  'relative isolate flex size-full gap-4 overflow-hidden rounded-2xl transition',
  {
    variants: {
      layout: {
        stacked: 'flex-col items-center justify-center px-3 py-7 text-center',
        cover: '',
        row: 'items-center justify-between p-4 text-left sm:px-5',
      },
      selected: {
        true: 'bg-(--accent-soft)',
        false: 'bg-(--surface-subtle) hover:bg-(--border-subtle) active:bg-(--border-subtle)',
      },
    },
  },
)

export interface ChoiceCardProps {
  /** Highlights the card and tells screen readers it is on. @default false */
  isSelected?: boolean
  /** Content centered under an emblem, filling the card, or side by side. @default 'row' */
  layout?: 'stacked' | 'cover' | 'row'
  /** Route to open, which makes the card a link. */
  to?: string
}

const props = withDefaults(defineProps<ChoiceCardProps>(), {
  isSelected: false,
  layout: 'row',
  to: undefined,
})

const cardClass = computed(() =>
  cardVariants({ layout: props.layout, selected: props.isSelected }),
)
</script>

<template>
  <NuxtLink v-if="to" :to="to" :class="cardClass">
    <UiSelectedDither v-if="isSelected" />
    <slot />
  </NuxtLink>
  <button v-else type="button" :aria-pressed="isSelected" :class="cardClass">
    <UiSelectedDither v-if="isSelected" />
    <slot />
  </button>
</template>
