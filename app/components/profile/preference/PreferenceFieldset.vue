<script setup lang="ts">
import { storeToRefs } from 'pinia'

import { useSettingsStore } from '~/stores/profile/settings'

export interface PreferenceFieldsetProps {
  /** False for languages without special characters. @default true */
  hasAccents?: boolean
}

withDefaults(defineProps<PreferenceFieldsetProps>(), { hasAccents: true })

const { showWordSlots, strictAccents, showTimer } = storeToRefs(useSettingsStore())
</script>

<template>
  <fieldset class="flex flex-col items-start text-(--ink-secondary)">
    <legend class="mb-1 font-medium text-(--ink-primary)">While you type</legend>
    <UiCheckbox data-action="check-word-lengths" v-model="showWordSlots"
      >Show how long each word is</UiCheckbox
    >
    <UiCheckbox v-if="hasAccents" data-action="check-exact-accents" v-model="strictAccents"
      >Accents must be exact</UiCheckbox
    >
    <UiCheckbox data-action="check-timer" v-model="showTimer">Show a timer</UiCheckbox>
  </fieldset>
</template>
