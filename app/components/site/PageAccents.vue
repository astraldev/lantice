<script setup lang="ts">
import { useTemplateRef, watch } from 'vue'

import { animate, stagger } from '#nanime/utils'
import { useEffectsStore } from '~/stores/profile/effects'

const WIGGLE_DURATION_MS = 700
const WIGGLE_STAGGER_MS = 50

const route = useRoute()
const effects = useEffectsStore()
const layerRef = useTemplateRef('layer')

function wiggle() {
  if (!layerRef.value || effects.isReduced) {
    return
  }
  animate(layerRef.value.children, {
    rotate: [0, 14, -10, 0],
    scale: [1, 1.12, 1],
    duration: WIGGLE_DURATION_MS,
    delay: stagger(WIGGLE_STAGGER_MS),
    ease: 'inOut(2)',
  })
}

watch(() => route.path, wiggle)
</script>

<template>
  <div
    ref="layer"
    class="pointer-events-none fixed inset-0 -z-10 overflow-hidden text-(--accent-fill) opacity-60 max-xl:hidden print:hidden forced-colors:hidden"
    aria-hidden="true"
  >
    <svg
      viewBox="0 0 120 24"
      class="absolute top-28 left-[2%] w-28 -rotate-12"
      fill="none"
      stroke="currentColor"
      stroke-width="5"
      stroke-linecap="round"
    >
      <path d="M4 12q14-16 28 0t28 0 28 0 28 0" />
    </svg>
    <Icon name="lucide:heart" class="absolute top-24 right-[3%] size-8 rotate-12" />
    <span class="absolute top-[46%] left-[2.5%] size-7 rounded-full border-4 border-current" />
    <svg
      viewBox="0 0 92 24"
      class="absolute top-[56%] right-[1.5%] w-20 rotate-[70deg]"
      fill="none"
      stroke="currentColor"
      stroke-width="5"
      stroke-linecap="round"
    >
      <path d="M4 12q14-16 28 0t28 0 28 0" />
    </svg>
    <Icon name="lucide:triangle" class="absolute top-[74%] left-[4%] size-8 -rotate-12" />
  </div>
</template>
