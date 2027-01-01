<script setup lang="ts">
import { computed } from 'vue'

import type { WordExample } from '#shared/types/corpus'
import { findSupportedLanguage } from '~/utils/languages'

export interface EntryProps {
  /** Word to explain. */
  word: string
  /** ISO 639-1 language code of the word. */
  language: string
  /** Sentences from the stories that use the word. */
  examples: WordExample[]
}

const props = defineProps<EntryProps>()

const dir = computed(() => findSupportedLanguage(props.language)?.dir)
</script>

<template>
  <div class="flex flex-col gap-5">
    <DictionaryDefinition :word="word" :language="language" />
    <div v-if="examples.length > 0" class="divider flex flex-col gap-6">
      <h3 class="text-(--ink-secondary)">In a story</h3>
      <div v-for="example in examples" :key="example.target" class="flex flex-col gap-3">
        <p :lang="language" :dir="dir">{{ example.target }}</p>
        <p class="text-(--ink-secondary) italic">{{ example.source }}</p>
      </div>
    </div>
  </div>
</template>
