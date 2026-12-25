<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed } from 'vue'

import { useCorpusLevel } from '~/composables/corpus/useCorpusLevel'
import { fitSentenceCount } from '~/practice/custom-round'
import { useSettingsStore } from '~/stores/profile/settings'

const { customSentenceCounts } = useAppConfig().story
const { course, practice } = storeToRefs(useSettingsStore())
const { stories } = useCorpusLevel(course)

const selectedCount = computed(() => fitCount(practice.value.sentenceCount))
const counts = computed(() =>
  customSentenceCounts.map((count) => ({ count, isAvailable: fitCount(count) === count })),
)

function fitCount(sentenceCount: number) {
  return fitSentenceCount({
    stories: stories.value,
    order: practice.value.order,
    sentenceCount,
    offered: customSentenceCounts,
  })
}
</script>

<template>
  <div class="flex flex-col gap-6">
    <fieldset>
      <legend class="mb-3 font-medium">Order</legend>
      <div class="grid gap-3 sm:grid-cols-2">
        <UiChoiceCard
          data-action="pick-order"
          data-value="mixed"
          :is-selected="practice.order === 'mixed'"
          @click="practice.order = 'mixed'"
        >
          <span class="flex flex-col">
            <span class="font-medium">Mixed</span>
            <span class="text-(--ink-secondary)">Sentences from different stories</span>
          </span>
        </UiChoiceCard>
        <UiChoiceCard
          data-action="pick-order"
          data-value="story"
          :is-selected="practice.order === 'story'"
          @click="practice.order = 'story'"
        >
          <span class="flex flex-col">
            <span class="font-medium">Follow a story</span>
            <span class="text-(--ink-secondary)">A random story from its first sentence</span>
          </span>
        </UiChoiceCard>
      </div>
    </fieldset>
    <fieldset>
      <legend class="mb-3 font-medium">Sentences</legend>
      <div class="grid grid-cols-3 gap-3 sm:grid-cols-6">
        <UiChoiceCard
          v-for="{ count, isAvailable } in counts"
          :key="count"
          data-action="pick-sentence-count"
          :data-value="count"
          :is-selected="count === selectedCount"
          :disabled="!isAvailable"
          @click="practice.sentenceCount = count"
        >
          <span class="font-medium tabular-nums">{{ count }}</span>
        </UiChoiceCard>
      </div>
    </fieldset>
  </div>
</template>
