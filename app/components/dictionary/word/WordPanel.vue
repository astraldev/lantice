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
  <DictionaryWordDialog v-model:open="isOpen" v-bind="lookup" />
</template>
