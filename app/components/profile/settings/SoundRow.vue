<script setup lang="ts">
import { computed, useId } from 'vue'

import { useCompletionSound } from '~/composables/page/useCompletionSound'
import { useSettingsStore } from '~/stores/profile/settings'
import { SOUNDS } from '~/utils/sounds'

const settings = useSettingsStore()
const { playCompletion } = useCompletionSound()
const selectId = useId()

/** Plays the sound that was picked. */
const sound = computed({
  get: () => settings.sound,
  set: (picked) => {
    settings.sound = picked
    playCompletion().catch(() => {})
  },
})
</script>

<template>
  <UiLabeledRow label="Sound" description="After each sentence" :control-id="selectId">
    <UiSelect :id="selectId" v-model="sound" data-action="pick-sound" :options="SOUNDS" />
  </UiLabeledRow>
</template>
