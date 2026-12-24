<script setup lang="ts">
import type { TextDirection, WordExample } from '~~/shared/types/corpus'

export interface EntryDialogProps {
  /** Word to explain. */
  word: string
  /** ISO 639-1 language code of the word. */
  language: string
  /** Reading direction of the word's language. */
  dir: TextDirection
  /** Sentences from the stories that use the word. */
  examples: WordExample[]
  /** Word listed before this one, if any. */
  previousWord?: string
  /** Word listed after this one, if any. */
  nextWord?: string
}

const emit = defineEmits<{
  picked: [word: string]
}>()

const isOpen = defineModel<boolean>('open', { required: true })

const props = defineProps<EntryDialogProps>()

function showPrevious() {
  if (props.previousWord) {
    emit('picked', props.previousWord)
  }
}

function showNext() {
  if (props.nextWord) {
    emit('picked', props.nextWord)
  }
}
</script>

<template>
  <UiDialog
    v-model:open="isOpen"
    :title="word"
    description="Dictionary entry"
    hides-description
    content-class="max-sm:mb-4"
  >
    <DictionaryEntry
      data-view="word-entry"
      :word="word"
      :language="language"
      :dir="dir"
      :examples="examples"
    />
    <div class="flex gap-3">
      <UiButton
        data-action="previous-word"
        button-class="flex-1"
        :disabled="!previousWord"
        @click="showPrevious"
      >
        Previous
      </UiButton>
      <UiButton
        data-action="next-word"
        button-class="flex-1"
        :disabled="!nextWord"
        @click="showNext"
      >
        Next
      </UiButton>
    </div>
  </UiDialog>
</template>
