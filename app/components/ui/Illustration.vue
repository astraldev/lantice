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
  /** Draw a dithered sphere behind the picture. @default false */
  hasBackdrop?: boolean
  /** Extra classes applied to the wrapping `<figure>`. @default '' */
  figureClass?: string
}

const props = withDefaults(defineProps<IllustrationProps>(), {
  width: 1024,
  height: 768,
  preload: false,
  hasBackdrop: false,
  figureClass: '',
})

const containerClass = computed(() => cn('relative mx-auto w-full', props.figureClass))
const loadingMode = computed<'eager' | 'lazy'>(() => (props.preload ? 'eager' : 'lazy'))
</script>

<template>
  <figure :class="containerClass">
    <UiDither
      v-if="hasBackdrop"
      shape="sphere"
      class="absolute inset-x-0 top-[6%] mx-auto aspect-square h-[82%] text-(--accent-primary) opacity-35"
    />
    <NuxtImg
      :src="lightSrc"
      :alt="alt"
      :width="width"
      :height="height"
      :preload="preload"
      :loading="loadingMode"
      class="theme-light-only relative aspect-4/3 w-full"
    />
    <NuxtImg
      :src="darkSrc"
      :alt="alt"
      :width="width"
      :height="height"
      :preload="preload"
      :loading="loadingMode"
      class="theme-dark-only relative aspect-4/3 w-full"
    />
  </figure>
</template>
