<script setup lang="ts">
import { computed } from 'vue'

import { useWordPanelStore } from '~/stores/dictionary/word-panel'

const wordPanel = useWordPanelStore()

const isOpen = computed({
  get: () => wordPanel.isOpen,
  set: wordPanel.close,
})
const lookup = computed(() => wordPanel.shownWord ?? { word: '', language: '' })
</script>

<template>
  <UiDialog
    v-model:open="isOpen"
    :title="lookup.word"
    description="Dictionary entry"
    hides-description
    content-class="max-sm:mb-4"
  >
    <p
      v-if="lookup.reference"
      data-view="reference"
      class="-mt-3 text-sm text-(--ink-secondary) italic"
    >
      From
      <bdi class="font-semibold text-(--accent)" lang="en">{{ lookup.reference }}</bdi>
    </p>
    <DictionaryDefinition
      data-view="word-panel"
      :data-value="lookup.word"
      :word="lookup.word"
      :language="lookup.language"
    />
  </UiDialog>
</template>
