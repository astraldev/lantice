<script setup lang="ts">
import { promiseTimeout, until } from '@vueuse/core'
import { storeToRefs } from 'pinia'
import { onMounted } from 'vue'

import { useFirstLoadStore } from '~/stores/first-load'

/** Shortest time on screen, so a fast load does not make the screen itself flash. */
const MIN_VISIBLE_MS = 500

const firstLoad = useFirstLoadStore()
const { isDone, isPageReady } = storeToRefs(firstLoad)

onMounted(async () => {
  await Promise.all([
    until(isPageReady).toBe(true),
    promiseTimeout(Math.max(0, MIN_VISIBLE_MS - performance.now())),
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
      <span class="mark" aria-hidden="true"><span class="wave" /></span>
      <span class="text-xl font-semibold tracking-tight">Lantice</span>
      <span class="sr-only">Loading</span>
    </div>
  </Transition>
</template>

<style scoped>
/* Uncovers the page by itself when the scripts never start. */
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

/* 24 drawings of a dithered wave, one under the other. */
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
