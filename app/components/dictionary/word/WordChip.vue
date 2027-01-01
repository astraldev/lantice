<script setup lang="ts">
import { cva } from 'class-variance-authority'
import { computed } from 'vue'

const chipVariants = cva('border font-medium', {
  variants: {
    state: {
      completed: 'border-transparent bg-(--correct-soft) text-(--correct)',
      skipped: 'border-transparent bg-(--skipped-soft) text-(--skipped)',
      selected: 'border-transparent bg-(--accent-soft) text-(--accent)',
      given: 'border-transparent text-(--ink-secondary)',
      active: 'border-(--border-strong) bg-(--surface-subtle)',
      pending: 'border-(--border-subtle)',
      plain: 'border-transparent bg-(--surface-subtle)',
    },
    layout: {
      box: 'word-box',
      inline: 'inline rounded-md px-1',
    },
  },
})

/** A `given` word was filled in, and `selected` and `plain` have nothing to do with typing. */
export type WordChipState =
  | 'completed'
  | 'skipped'
  | 'given'
  | 'active'
  | 'pending'
  | 'selected'
  | 'plain'

export interface WordChipProps {
  /** What is known about the word, which sets the colors. */
  state: WordChipState
  /** Makes it a button. @default false */
  isPressable?: boolean
  /** `inline` sits in a line of text. @default 'box' */
  layout?: 'box' | 'inline'
}

const props = withDefaults(defineProps<WordChipProps>(), {
  isPressable: false,
  layout: 'box',
})

const tag = computed(() => (props.isPressable ? 'button' : 'span'))
const buttonType = computed(() => (props.isPressable ? 'button' : undefined))
const chipClass = computed(() => chipVariants({ state: props.state, layout: props.layout }))
</script>

<template>
  <component :is="tag" :type="buttonType" :class="chipClass">
    <slot />
  </component>
</template>
