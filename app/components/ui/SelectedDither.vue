<script setup lang="ts">
import { computed } from 'vue'

export interface SelectedDitherProps {
  /** `card` fills a card's right quarter, `disc` the right half of a round mark. @default 'card' */
  shape?: 'card' | 'disc'
}

const props = withDefaults(defineProps<SelectedDitherProps>(), { shape: 'card' })

const placeClass = computed(() =>
  props.shape === 'disc' ? 'w-full mask-l-from-50%' : 'w-1/4 mask-l-from-10%',
)
</script>

<template>
  <UiDither
    shape="wave"
    class="absolute inset-y-0 right-0 -z-10 animate-appear"
    :class="placeClass"
  />
</template>
