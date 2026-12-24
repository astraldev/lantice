<script setup lang="ts">
import type { TextDirection, WordExample } from '~~/shared/types/corpus'

export interface EntryProps {
  /** Word to explain. */
  word: string
  /** ISO 639-1 language code of the word. */
  language: string
  /** Reading direction of the word's language. */
  dir: TextDirection
  /** Sentences from the stories that use the word. */
  examples: WordExample[]
}

defineProps<EntryProps>()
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
