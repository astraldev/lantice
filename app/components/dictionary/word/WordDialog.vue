<script setup lang="ts">
import type { WordExample } from '#shared/types/corpus'

export interface WordDialogProps {
  /** Word to explain. */
  word: string
  /** ISO 639-1 language code of the word. */
  language: string
  /** The English word that was tapped, when `word` is its translation. @default '' */
  reference?: string
  /** Sentences from the stories that use the word. @default [] */
  examples?: WordExample[]
}

const isOpen = defineModel<boolean>('open', { required: true })

withDefaults(defineProps<WordDialogProps>(), {
  reference: '',
  examples: () => [],
})
</script>

<template>
  <UiDialog
    v-model:open="isOpen"
    :title="word"
    description="Dictionary entry"
    hides-description
    content-class="max-sm:mb-4"
  >
    <p
      v-if="reference"
      data-view="reference"
      class="-mt-3 text-sm text-(--ink-secondary) italic"
    >
      From
      <bdi class="font-semibold text-(--accent)" lang="en">{{ reference }}</bdi>
    </p>
    <DictionaryEntry
      data-view="word-panel"
      :data-value="word"
      :word="word"
      :language="language"
      :examples="examples"
    />
    <slot />
  </UiDialog>
</template>
