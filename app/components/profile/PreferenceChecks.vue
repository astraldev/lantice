<script setup lang="ts">
import { usePreferences } from '~/composables/usePreferences'

export interface PreferenceChecksProps {
  /** False for languages without special characters. @default true */
  hasAccents?: boolean
}

withDefaults(defineProps<PreferenceChecksProps>(), { hasAccents: true })

const { showWordSlots, strictAccents } = usePreferences()
</script>

<template>
  <fieldset class="flex flex-wrap gap-x-8 text-(--ink-secondary)">
    <legend class="mb-1 font-medium text-(--ink-primary)">While you type</legend>
    <UiCheckbox data-action="check-word-lengths" v-model="showWordSlots"
      >Show how long each word is</UiCheckbox
    >
    <UiCheckbox v-if="hasAccents" data-action="check-exact-accents" v-model="strictAccents"
      >Accents must be exact</UiCheckbox
    >
  </fieldset>
</template>
