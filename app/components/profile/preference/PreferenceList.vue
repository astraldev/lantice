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
      description="Show how long each word is"
    />
    <UiSwitch
      v-if="hasAccents"
      data-action="switch-exact-accents"
      v-model="strictAccents"
      label="Exact accents"
      description="Typing e for é counts as a mistake"
    />
    <slot />
    <UiSwitch
      data-action="switch-timer"
      v-model="showTimer"
      label="Timer"
      description="Show how long a story takes you"
    />
  </div>
</template>
