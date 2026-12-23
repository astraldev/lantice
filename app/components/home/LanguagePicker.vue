<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed } from 'vue'
import { SUPPORTED_LANGUAGES } from '~~/shared/data/languages'

import { useCourseStore } from '~/stores/practice/course'

const { course, isReady } = storeToRefs(useCourseStore())

// The saved language is only known in the browser, so nothing is shown and then replaced.
const pickerClass = computed(() => (isReady.value ? '' : 'invisible'))
</script>

<template>
  <span
    :class="pickerClass"
    class="relative inline-flex items-center text-(--ink-secondary) transition-colors hover:text-(--ink-primary)"
  >
    <Icon
      name="lucide:languages"
      class="pointer-events-none absolute left-3 size-4"
      aria-hidden="true"
    />
    <select
      v-model="course.language"
      aria-label="Language to practice"
      class="field-sizing-content min-h-11 appearance-none rounded-2xl bg-transparent pr-9 pl-9 transition-colors hover:bg-(--hover-tint)"
    >
      <option
        v-for="item in SUPPORTED_LANGUAGES"
        :key="item.code"
        :value="item.code"
        class="bg-(--surface-elevated) text-(--ink-primary)"
      >
        {{ item.name }}
      </option>
    </select>
    <Icon
      name="lucide:chevron-down"
      class="pointer-events-none absolute right-3 size-4"
      aria-hidden="true"
    />
  </span>
</template>
