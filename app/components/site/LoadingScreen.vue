<script setup lang="ts">
import { until } from '@vueuse/core'
import { storeToRefs } from 'pinia'
import { onMounted, useTemplateRef } from 'vue'

import { useFirstLoadStore } from '~/stores/first-load'

const firstLoad = useFirstLoadStore()
const { isDone, isPageReady } = storeToRefs(firstLoad)

const fill = useTemplateRef('fill')

onMounted(async () => {
  const animations = fill.value?.getAnimations() ?? []
  await Promise.allSettled([
    until(isPageReady).toBe(true),
    ...animations.map((animation) => animation.finished),
  ])
  firstLoad.finish()
})
</script>

<template>
  <Transition leave-active-class="pointer-events-none animate-disappear">
    <div
      v-if="!isDone"
      role="status"
      data-view="loading-screen"
      class="loading-screen fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-(--surface-page)"
    >
      <span class="mark" aria-hidden="true">
        <span ref="fill" class="fill">
          <span class="surface"><span class="wave" /></span>
        </span>
      </span>
      <span class="text-xl font-semibold tracking-tight">Lantice</span>
      <span class="sr-only">Loading</span>
    </div>
  </Transition>
</template>

<style scoped>
/* Removes the loading screen after a delay, in case the scripts never start. */
.loading-screen:not(.animate-disappear) {
  animation: give-up 200ms 8s forwards !important;
}

@keyframes give-up {
  to {
    opacity: 0;
    visibility: hidden;
  }
}

@media (scripting: none) {
  .loading-screen {
    display: none;
  }
}

.mark {
  width: 96px;
  height: 96px;
  overflow: hidden;
  background: var(--accent-soft);
  mask: url('~/assets/icons/logo.svg') center / contain no-repeat;
}

/* Rises until the filled part below the wave covers the whole logo. */
.fill {
  display: block;
  height: 200%;
  background: linear-gradient(transparent 50%, var(--accent-fill) 50%);
  animation: rise 1.4s steps(64) both;
}

@keyframes rise {
  from {
    translate: 0 50%;
  }

  to {
    translate: 0 -50%;
  }
}

.surface {
  display: block;
  height: 50%;
  overflow: hidden;
}

/* The image holds 24 frames of a dithered wave, one below the other. */
.wave {
  display: block;
  height: 2400%;
  background: var(--accent-fill);
  mask: url('~/assets/images/dither-wave.png') top / 100% 100% no-repeat;
  animation: wave 2s steps(24) infinite;
}

@keyframes wave {
  to {
    translate: 0 -100%;
  }
}
</style>
