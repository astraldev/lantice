<script setup lang="ts">
import { cn } from 'cn'
import { computed } from 'vue'

export interface IllustrationProps {
  /** Public path to the light-mode illustration asset. */
  lightSrc: string
  /** Public path to the dark-mode illustration asset. */
  darkSrc: string
  /** Accessible alt text describing the illustration. */
  alt: string
  /** Intrinsic pixel width for aspect-ratio reservation. @default 1024 */
  width?: number
  /** Intrinsic pixel height for aspect-ratio reservation. @default 768 */
  height?: number
  /** Preload image when above the fold. @default false */
  preload?: boolean
  /** Extra classes applied to the wrapping `<figure>`. @default '' */
  figureClass?: string
}

const props = withDefaults(defineProps<IllustrationProps>(), {
  width: 1024,
  height: 768,
  preload: false,
  figureClass: '',
})

const containerClass = computed(() => cn('mx-auto w-full', props.figureClass))
const loadingMode = computed<'eager' | 'lazy'>(() => (props.preload ? 'eager' : 'lazy'))
</script>

<template>
  <figure :class="containerClass">
    <NuxtImg
      :src="lightSrc"
      :alt="alt"
      :width="width"
      :height="height"
      :preload="preload"
      :loading="loadingMode"
      class="theme-light-only aspect-4/3 w-full"
    />
    <NuxtImg
      :src="darkSrc"
      :alt="alt"
      :width="width"
      :height="height"
      :preload="preload"
      :loading="loadingMode"
      class="theme-dark-only aspect-4/3 w-full"
    />
  </figure>
</template>
