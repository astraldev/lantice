<script setup lang="ts">
import { computed } from 'vue'

import { useCorpusLevel } from '~/composables/useCorpus'
import { useCourseStore } from '~/stores/practice/course'

const MAX_STORIES = 4

export interface StoryStepProps {
  /** Id of the chosen story. An empty string means the first one. */
  selectedId: string
}

const emit = defineEmits<{
  selected: [id: string]
}>()

const props = defineProps<StoryStepProps>()

const courseStore = useCourseStore()
const { stories, error } = useCorpusLevel({
  language: () => courseStore.language.code,
  level: () => courseStore.course.level,
})

const items = computed(() => stories.value.slice(0, MAX_STORIES))
const activeId = computed(() => props.selectedId || items.value[0]?.id)

function handleSelect(id: string) {
  emit('selected', id)
}
</script>

<template>
  <p v-if="error" role="alert">
    Stories did not load. Check your connection and reload the page.
  </p>
  <ul
    v-else
    data-stagger
    class="grid min-h-60 animate-appear content-start gap-3 sm:grid-cols-2 sm:gap-4"
  >
    <li v-for="item in items" :key="item.id">
      <UiChoiceCard
        data-action="pick-first-story"
        :data-value="item.id"
        :is-selected="item.id === activeId"
        @click="handleSelect(item.id)"
      >
        <span class="flex h-full flex-col gap-1">
          <bdi class="text-lg font-medium" :lang="item.language">{{ item.title }}</bdi>
          <span class="text-(--ink-secondary) italic">{{ item.summary }}</span>
          <span class="mt-auto pt-2 text-(--ink-secondary)">
            {{ item.sentenceCount }} sentences
          </span>
        </span>
      </UiChoiceCard>
    </li>
  </ul>
</template>
