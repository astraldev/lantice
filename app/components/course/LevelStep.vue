<script setup lang="ts">
import { computed } from 'vue'

import { CEFR_LEVELS } from '#shared/data/cefr-levels'
import type { CefrLevel } from '#shared/types/corpus'
import { useCorpusManifest } from '~/composables/corpus/useCorpusManifest'
import { useSettingsStore } from '~/stores/profile/settings'

const emit = defineEmits<{
  picked: []
}>()

const settings = useSettingsStore()
const { data: manifest } = useCorpusManifest()

const levels = computed(() => {
  const language = manifest.value.languages.find(
    (entry) => entry.code === settings.language.code,
  )
  return CEFR_LEVELS.map((entry) => ({
    ...entry,
    storyCount: language?.levels.find((item) => item.level === entry.code)?.storyCount ?? 0,
  }))
})

function pick(level: CefrLevel) {
  settings.course.level = level
  emit('picked')
}
</script>

<template>
  <ul data-stagger class="flex flex-col gap-3">
    <li v-for="item in levels" :key="item.code">
      <UiChoiceCard
        data-action="pick-level"
        :data-value="item.code"
        :is-selected="item.code === settings.course.level"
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
