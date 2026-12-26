<script setup lang="ts">
import { computed } from 'vue'

import { useSettingsStore } from '~/stores/profile/settings'
import { LANGUAGE_OPTIONS } from '~/utils/languages'

defineOptions({ inheritAttrs: false })

const settings = useSettingsStore()

// The page is built without the saved language. The picker stays hidden until that is read, so the
// default language does not flash first.
const pickerClass = computed(() => (settings.isCourseReady ? '' : 'invisible'))
</script>

<template>
  <span :class="pickerClass">
    <UiSelect
      :model-value="settings.course.language"
      @update:model-value="settings.chooseCourse({ language: $event })"
      v-bind="$attrs"
      variant="ghost"
      icon="lucide:languages"
      aria-label="Language to practice"
      :options="LANGUAGE_OPTIONS"
    />
  </span>
</template>
