<script setup lang="ts">
import { computed } from 'vue'

const PLACEMENTS = {
  card: { pattern: 'wave', class: 'w-1/4 mask-l-from-10%' },
  disc: {
    pattern: 'sphere',
    class:
      'w-full mask-circle mask-radial-closest-side mask-radial-from-30% mask-radial-to-65%',
  },
} as const

export interface SelectedDitherProps {
  /** `card` fills a card's right quarter, `disc` fades out from the center of a round mark. @default 'card' */
  shape?: keyof typeof PLACEMENTS
}

const props = withDefaults(defineProps<SelectedDitherProps>(), { shape: 'card' })

const placement = computed(() => PLACEMENTS[props.shape])
</script>

<template>
  <UiDither
    :shape="placement.pattern"
    class="absolute inset-y-0 right-0 -z-10 animate-appear"
    :class="placement.class"
  />
</template>
