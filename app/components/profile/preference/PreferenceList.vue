<script setup lang="ts">
import { storeToRefs } from 'pinia'

import { useSettingsStore } from '~/stores/profile/settings'

export interface PreferenceListProps {
  /** False for languages without special characters. @default true */
  hasAccents?: boolean
}

withDefaults(defineProps<PreferenceListProps>(), { hasAccents: true })

const { showWordSlots, strictAccents, showTimer } = storeToRefs(useSettingsStore())
</script>

<template>
  <div class="flex w-full flex-col gap-5">
    <UiSwitch
      data-action="switch-word-lengths"
      v-model="showWordSlots"
      label="Word lengths"
      description="A line under each word shows how long it is"
    />
    <UiSwitch
      v-if="hasAccents"
      data-action="switch-exact-accents"
      v-model="strictAccents"
      label="Exact accents"
      description="Typing e for é is a mistake"
    />
    <UiSwitch data-action="switch-timer" v-model="showTimer" label="Timer" />
  </div>
</template>
