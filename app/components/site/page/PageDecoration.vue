<script setup lang="ts">
import { useTemplateRef, watch } from 'vue'

import { animate, stagger } from '#nanime/utils'
import { useSettingsStore } from '~/stores/profile/settings'

const route = useRoute()
const settings = useSettingsStore()
const layerRef = useTemplateRef('layer')

function wiggle() {
  if (!layerRef.value || settings.isMotionReduced) {
    return
  }
  animate(layerRef.value.children, {
    rotate: [0, 14, -10, 0],
    scale: [1, 1.12, 1],
    duration: 700,
    delay: stagger(50),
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
    <UiSquiggle :waves="4" class="absolute top-28 left-[2%] w-28 -rotate-12" />
    <Icon name="lucide:heart" class="absolute top-24 right-[3%] size-8 rotate-12" />
    <span class="absolute top-[46%] left-[2.5%] size-7 rounded-full border-4 border-current" />
    <UiSquiggle :waves="3" class="absolute top-[56%] right-[1.5%] w-20 rotate-[70deg]" />
    <Icon name="lucide:triangle" class="absolute top-[74%] left-[4%] size-8 -rotate-12" />
  </div>
</template>
