<script setup lang="ts">
import { computed } from 'vue'

import { useCorpusLevel } from '~/composables/corpus/useCorpusLevel'
import { useSettingsStore } from '~/stores/profile/settings'

export interface StoryStepProps {
  /** Id of the chosen story. An empty string means the first one. */
  selectedId: string
  /** Story to show instead of the first four. @default '' */
  onlyId?: string
}

const emit = defineEmits<{
  selected: [id: string]
}>()

const props = withDefaults(defineProps<StoryStepProps>(), { onlyId: '' })

const settings = useSettingsStore()
const { stories, error } = useCorpusLevel(() => settings.course)

const items = computed(() =>
  props.onlyId
    ? stories.value.filter((item) => item.id === props.onlyId)
    : stories.value.slice(0, 4),
)
// Room for the cards, so nothing moves when they load.
const listClass = computed(() => (props.onlyId ? 'min-h-30' : 'min-h-60 sm:grid-cols-2'))
const activeId = computed(() => props.selectedId || items.value[0]?.id)
</script>

<template>
  <p v-if="error" role="alert">
    Stories did not load. Check your connection and reload the page.
  </p>
  <ul
    v-else
    data-stagger
    :class="listClass"
    class="grid animate-appear content-start gap-3 sm:gap-4"
  >
    <li v-for="item in items" :key="item.id">
      <UiChoiceCard
        data-action="pick-first-story"
        :data-value="item.id"
        :is-selected="item.id === activeId"
        @click="emit('selected', item.id)"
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
