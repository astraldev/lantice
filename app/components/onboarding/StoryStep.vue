<script setup lang="ts">
import { cva } from 'class-variance-authority'
import { computed } from 'vue'
import type { CefrLevel } from '~~/shared/types/corpus'

import { useCorpusLevel } from '~/composables/useCorpus'

const MAX_STORIES = 4

const storyVariants = cva(
  'flex h-full w-full cursor-pointer flex-col gap-1 rounded-2xl border p-5 text-left transition-colors',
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

export interface StoryStepProps {
  /** Chosen language code. */
  language: string
  /** Chosen level. */
  level: CefrLevel
  /** Id of the chosen story. An empty string means the first one. */
  selectedId: string
}

const emit = defineEmits<{
  selected: [id: string]
}>()

const props = defineProps<StoryStepProps>()

const { stories, error } = useCorpusLevel({
  language: () => props.language,
  level: () => props.level,
})

const items = computed(() =>
  stories.value.slice(0, MAX_STORIES).map((story, index) => {
    const isSelected = props.selectedId ? story.id === props.selectedId : index === 0
    return { ...story, isSelected, buttonClass: storyVariants({ selected: isSelected }) }
  }),
)

function handleSelect(id: string) {
  emit('selected', id)
}
</script>

<template>
  <p v-if="error" role="alert">
    Stories did not load. Check your connection and reload the page.
  </p>
  <ul v-else class="grid min-h-60 content-start gap-3 sm:grid-cols-2 sm:gap-4">
    <li v-for="item in items" :key="item.id">
      <button
        type="button"
        :aria-pressed="item.isSelected"
        :class="item.buttonClass"
        @click="handleSelect(item.id)"
      >
        <bdi class="text-lg font-medium" :lang="item.language">{{ item.title }}</bdi>
        <span class="text-(--ink-secondary)">{{ item.summary }}</span>
        <span class="mt-auto pt-2 text-(--ink-secondary)">
          {{ item.sentenceCount }} sentences
        </span>
      </button>
    </li>
  </ul>
</template>
