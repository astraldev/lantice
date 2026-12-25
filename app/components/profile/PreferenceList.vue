<script setup lang="ts">
import { usePreferences } from '~/composables/usePreferences'

export interface PreferenceListProps {
  /** False for languages without special characters. @default true */
  hasAccents?: boolean
}

withDefaults(defineProps<PreferenceListProps>(), { hasAccents: true })

const { showWordSlots, strictAccents } = usePreferences()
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
  </div>
</template>
