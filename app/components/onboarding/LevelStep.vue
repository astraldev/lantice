<script setup lang="ts">
import { cva } from 'class-variance-authority'
import { computed } from 'vue'
import { CEFR_LEVELS } from '~~/shared/data/languages'
import type { LanguageCatalogEntry } from '~~/shared/data/languages'
import type { CefrLevel } from '~~/shared/types/corpus'

import { useCorpusManifest } from '~/composables/useCorpus'

const levelVariants = cva(
  'flex h-full w-full cursor-pointer items-center justify-between gap-4 rounded-2xl border p-4 text-left transition-colors sm:px-5',
  {
    variants: {
      selected: {
        true: 'border-(--accent-primary) bg-(--accent-primary-soft)',
        false:
          'border-(--border-subtle) bg-(--surface-elevated) hover:border-(--border-strong)',
      },
    },
  },
)

export interface LevelStepProps {
  /** Language whose levels are offered. */
  language: LanguageCatalogEntry
  /** Currently chosen level. */
  selectedLevel: CefrLevel
}

const emit = defineEmits<{
  selected: [level: CefrLevel]
}>()

const props = defineProps<LevelStepProps>()

const { data: manifest } = useCorpusManifest()

const levels = computed(() => {
  const bands = manifest.value.languages.find((entry) => entry.code === props.language.code)
  return CEFR_LEVELS.filter((entry) => props.language.levels.includes(entry.code)).map(
    (entry) => {
      const count = bands?.levels.find((band) => band.level === entry.code)?.storyCount ?? 0
      return {
        ...entry,
        countLabel: formatStoryCount(count),
        isSelected: entry.code === props.selectedLevel,
        buttonClass: levelVariants({ selected: entry.code === props.selectedLevel }),
      }
    },
  )
})

function handleSelect(level: CefrLevel) {
  emit('selected', level)
}

function formatStoryCount(count: number): string {
  if (count === 0) return ''
  return count === 1 ? '1 story' : `${count} stories`
}
</script>

<template>
  <ul class="grid gap-3 sm:grid-cols-2">
    <li v-for="item in levels" :key="item.code">
      <button
        type="button"
        :aria-pressed="item.isSelected"
        :class="item.buttonClass"
        @click="handleSelect(item.code)"
      >
        <span class="flex flex-col">
          <span class="font-medium">{{ item.label }}</span>
          <span class="text-(--ink-secondary)">{{ item.summary }}</span>
        </span>
        <span class="flex shrink-0 flex-col items-end">
          <span>{{ item.code }}</span>
          <span class="text-(--ink-secondary)">{{ item.countLabel }}</span>
        </span>
      </button>
    </li>
  </ul>
</template>
