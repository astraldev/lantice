<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed } from 'vue'

import { useCourseStore } from '~/stores/practice/course'
import { LANGUAGE_OPTIONS } from '~/utils/practice/language-options'

const { course, isReady } = storeToRefs(useCourseStore())

// The saved language is only known in the browser, so nothing is shown and then replaced.
const pickerClass = computed(() => (isReady.value ? '' : 'invisible'))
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
