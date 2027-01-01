<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed } from 'vue'

import { usePairedDevicesStore } from '~/stores/profile/paired-devices'

const pairedDevices = usePairedDevicesStore()
const { connectedCount, isPaired } = storeToRefs(pairedDevices)

const isConnected = computed(() => connectedCount.value > 0)
const statusText = computed(() =>
  isConnected.value ? 'Up to date with each other' : 'Open Lantice there to catch up',
)
const dialogLabel = computed(() => (isPaired.value ? 'Add' : 'Sync'))
</script>

<template>
  <UiLabeledRow label="Other devices" description="Carry on where you left off">
    <template v-if="isPaired" #description>
      <span
        data-view="sync-status"
        :data-connected="isConnected || undefined"
        class="text-(--ink-secondary)"
        role="status"
        >{{ statusText }}</span
      >
    </template>
    <SyncDialog :label="dialogLabel" />
  </UiLabeledRow>
  <UiLabeledRow
    v-if="isPaired"
    label="Stop syncing"
    description="Each device keeps its own progress"
  >
    <UiButton data-action="stop-syncing" @click="pairedDevices.forgetAll">Stop</UiButton>
  </UiLabeledRow>
</template>
