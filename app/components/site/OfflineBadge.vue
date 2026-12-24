<script setup lang="ts">
import { useMounted, useOnline } from '@vueuse/core'
import { computed } from 'vue'

const isMounted = useMounted()
const isOnline = useOnline()

// Every page is built as if online, so the badge waits until Vue has taken over.
const isOffline = computed(() => isMounted.value && !isOnline.value)
</script>

<template>
  <span role="status">
    <span
      v-if="isOffline"
      data-view="offline"
      class="flex animate-appear items-center gap-1.5 text-sm text-(--ink-secondary)"
    >
      <Icon name="lucide:wifi-off" class="size-4" aria-hidden="true" />
      <span class="max-sm:sr-only">Offline</span>
    </span>
  </span>
</template>
