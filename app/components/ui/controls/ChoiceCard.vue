<script setup lang="ts">
import { cva } from 'class-variance-authority'
import { computed } from 'vue'

const DITHER_CLASS = 'absolute inset-y-0 right-0 -z-10 w-9/20 animate-appear mask-l-from-10%'

const cardVariants = cva(
  'relative isolate flex size-full gap-4 overflow-hidden rounded-2xl transition disabled:cursor-not-allowed disabled:opacity-45',
  {
    variants: {
      layout: {
        stacked: 'flex-col items-center justify-center px-3 py-7 text-center',
        cover: '',
        row: 'items-center justify-between p-4 text-left sm:px-5',
      },
      selected: {
        true: 'bg-(--accent-soft)',
        false:
          'bg-(--surface-subtle) hover:bg-(--border-subtle) active:bg-(--border-subtle) disabled:bg-(--surface-subtle)',
      },
    },
  },
)

export interface ChoiceCardProps {
  /** Highlights the card and marks it as selected for screen readers. @default false */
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
    <UiDither v-if="isSelected" shape="wave" :class="DITHER_CLASS" />
    <slot />
  </NuxtLink>
  <button v-else type="button" :aria-pressed="isSelected" :class="cardClass">
    <UiDither v-if="isSelected" shape="wave" :class="DITHER_CLASS" />
    <slot />
  </button>
</template>
