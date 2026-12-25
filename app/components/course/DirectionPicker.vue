<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed } from 'vue'

import { ENGLISH } from '#shared/data/languages'
import type { StoryDirection } from '#shared/types/corpus'
import { useSettingsStore } from '~/stores/profile/settings'

const { course, language } = storeToRefs(useSettingsStore())

const options = computed<{ value: StoryDirection; label: string }[]>(() => [
  { value: 'from-english', label: `${ENGLISH.name} to ${language.value.name}` },
  { value: 'to-english', label: `${language.value.name} to ${ENGLISH.name}` },
])
</script>

<template>
  <UiSelect
    data-action="choose-direction"
    v-model="course.direction"
    aria-label="Translate from and to"
    :options="options"
  />
</template>
