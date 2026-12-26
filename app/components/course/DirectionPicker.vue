<script setup lang="ts">
import { computed } from 'vue'

import { ENGLISH } from '#shared/data/languages'
import type { StoryDirection } from '#shared/types/corpus'
import { useSettingsStore } from '~/stores/profile/settings'

export interface DirectionPickerProps {
  /** English name of the language beside English. */
  languageName: string
}

const props = defineProps<DirectionPickerProps>()

const settings = useSettingsStore()

const options = computed<{ value: StoryDirection; label: string }[]>(() => [
  { value: 'from-english', label: `${ENGLISH.name} to ${props.languageName}` },
  { value: 'to-english', label: `${props.languageName} to ${ENGLISH.name}` },
])
</script>

<template>
  <UiSelect
    data-action="choose-direction"
    :model-value="settings.course.direction"
    aria-label="Translate from and to"
    :options="options"
    @update:model-value="settings.chooseCourse({ direction: $event })"
  />
</template>
