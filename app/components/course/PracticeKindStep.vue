<script setup lang="ts">
import { storeToRefs } from 'pinia'

import { useSettingsStore } from '~/stores/profile/settings'

const emit = defineEmits<{
  picked: []
}>()

const { practice } = storeToRefs(useSettingsStore())

function pick(kind: typeof practice.value.kind) {
  practice.value.kind = kind
  emit('picked')
}
</script>

<template>
  <ul data-stagger class="flex flex-col gap-3">
    <li>
      <UiChoiceCard
        data-action="pick-practice-kind"
        data-value="story"
        :is-selected="practice.kind === 'story'"
        @click="pick('story')"
      >
        <span class="flex flex-col">
          <span class="font-medium">A story</span>
          <span class="text-(--ink-secondary)">Translate one story from start to end</span>
        </span>
      </UiChoiceCard>
    </li>
    <li>
      <UiChoiceCard
        data-action="pick-practice-kind"
        data-value="custom"
        :is-selected="practice.kind === 'custom'"
        @click="pick('custom')"
      >
        <span class="flex flex-col">
          <span class="font-medium">Custom practice</span>
          <span class="text-(--ink-secondary)">Choose how many sentences to translate</span>
        </span>
      </UiChoiceCard>
    </li>
  </ul>
</template>
