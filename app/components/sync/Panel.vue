<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed } from 'vue'

import { usePairedDevicesStore } from '~/stores/profile/paired-devices'

const pairedDevices = usePairedDevicesStore()
const { connectedCount, isPaired } = storeToRefs(pairedDevices)

const isConnected = computed(() => connectedCount.value > 0)
const statusText = computed(() =>
  isConnected.value
    ? 'Your devices are up to date with each other'
    : 'Open Lantice on your other device to catch up',
)
const statusIcon = computed(() =>
  isConnected.value ? 'lucide:circle-check' : 'lucide:circle-dashed',
)
const dialogLabel = computed(() => (isPaired.value ? 'Add a device' : 'Sync devices'))
</script>

<template>
  <p
    v-if="isPaired"
    data-view="sync-status"
    :data-connected="isConnected || undefined"
    class="flex items-center gap-2"
    role="status"
  >
    <Icon :name="statusIcon" class="size-5 text-(--ink-secondary)" aria-hidden="true" />
    <span>{{ statusText }}</span>
  </p>
  <div class="flex flex-wrap gap-3">
    <SyncDialog :label="dialogLabel" />
    <UiButton v-if="isPaired" data-action="stop-syncing" @click="pairedDevices.forgetAll"
      >Stop syncing</UiButton
    >
  </div>
</template>
