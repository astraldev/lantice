<script setup lang="ts">
import { computed } from 'vue'
import { CEFR_LEVELS } from '~~/shared/data/languages'
import type { CefrLevel } from '~~/shared/types/corpus'

import { useCorpusManifest } from '~/composables/useCorpus'
import { useCourseStore } from '~/stores/practice/course'

const emit = defineEmits<{
  picked: []
}>()

const courseStore = useCourseStore()
const { data: manifest } = useCorpusManifest()

const levels = computed(() => {
  const language = manifest.value.languages.find(
    (entry) => entry.code === courseStore.language.code,
  )
  return CEFR_LEVELS.map((entry) => ({
    ...entry,
    storyCount: language?.levels.find((item) => item.level === entry.code)?.storyCount ?? 0,
  }))
})

function pick(level: CefrLevel) {
  courseStore.course.level = level
  emit('picked')
}
</script>

<template>
  <ul data-stagger class="flex flex-col gap-3">
    <li v-for="item in levels" :key="item.code">
      <UiChoiceCard
        data-action="pick-level"
        :data-value="item.code"
        :is-selected="item.code === courseStore.course.level"
        @click="pick(item.code)"
      >
        <span class="flex flex-col">
          <span class="font-medium">{{ item.label }}</span>
          <span class="text-(--ink-secondary)">{{ item.summary }}</span>
        </span>
        <span class="flex shrink-0 flex-col items-end">
          <span>{{ item.code }}</span>
          <span class="text-(--ink-secondary)">{{ item.storyCount }} stories</span>
        </span>
      </UiChoiceCard>
    </li>
  </ul>
</template>
