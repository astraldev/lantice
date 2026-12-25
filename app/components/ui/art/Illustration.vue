<script setup lang="ts">
import { cn } from 'cn'
import { computed } from 'vue'

export interface IllustrationProps {
  /** Drawing in `public/illustrations`, without its extension. It takes the theme's colors. */
  name: 'reading' | 'reading-side'
  /** Text describing the drawing. Empty when it is only decoration. */
  alt: string
  /** Draw a dithered sphere behind the picture. @default false */
  hasBackdrop?: boolean
  /** Extra classes applied to the wrapping `<figure>`. @default '' */
  figureClass?: string
}

const props = withDefaults(defineProps<IllustrationProps>(), {
  hasBackdrop: false,
  figureClass: '',
})

const containerClass = computed(() => cn('relative mx-auto w-full', props.figureClass))
const source = computed(() => `/illustrations/${props.name}.svg#art`)
const role = computed(() => (props.alt ? 'img' : 'presentation'))
</script>

<template>
  <figure :class="containerClass">
    <UiDither
      v-if="hasBackdrop"
      shape="sphere"
      class="absolute inset-x-0 top-[6%] mx-auto aspect-square h-[82%]"
    />
    <svg
      viewBox="0 0 1024 768"
      :role="role"
      :aria-label="alt || undefined"
      class="relative aspect-4/3 w-full"
    >
      <use :href="source" />
    </svg>
  </figure>
</template>
