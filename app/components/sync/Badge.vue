<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed } from 'vue'

import { usePairedDevicesStore } from '~/stores/profile/paired-devices'

const { connectedCount, isSyncing } = storeToRefs(usePairedDevicesStore())

const label = computed(() => (isSyncing.value ? 'Syncing' : 'In sync'))
const iconClass = computed(() => (isSyncing.value ? 'animate-spin' : ''))
</script>

<template>
  <p
    v-if="connectedCount > 0"
    data-view="sync-badge"
    :data-syncing="isSyncing || undefined"
    class="flex animate-appear items-center gap-1.5 text-sm text-(--ink-secondary)"
    role="status"
  >
    <Icon name="lucide:refresh-cw" class="size-4" :class="iconClass" aria-hidden="true" />
    <span>{{ label }}</span>
  </p>
</template>
