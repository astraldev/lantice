<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed } from 'vue'

import { useSettingsStore } from '~/stores/profile/settings'
import { LANGUAGE_OPTIONS } from '~/utils/languages'

const { course, isCourseReady } = storeToRefs(useSettingsStore())

// The page is built without the saved language. Hidden until it is read, so no other language
// flashes.
const pickerClass = computed(() => (isCourseReady.value ? '' : 'invisible'))
</script>

<template>
  <span :class="pickerClass">
    <UiSelect
      data-action="choose-language"
      v-model="course.language"
      variant="ghost"
      icon="lucide:languages"
      aria-label="Language to practice"
      :options="LANGUAGE_OPTIONS"
    />
  </span>
</template>
