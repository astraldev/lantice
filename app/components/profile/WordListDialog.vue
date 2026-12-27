<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue'

import type { WordChipListProps } from '~/components/dictionary/WordChipList.vue'
import { useWordSearch } from '~/composables/corpus/useWordSearch'

export interface WordListDialogProps {
  /** Heading. */
  title: string
  /** ISO 639-1 code of the language of the words. */
  language: string
  /** Words to list. */
  words: WordChipListProps['words']
  /** Whether the person missed the words or knows them. */
  kind: NonNullable<WordChipListProps['kind']>
}

const isOpen = defineModel<boolean>('open', { default: false })

const props = defineProps<WordListDialogProps>()

const searchId = useId()
const search = ref('')

const { searchableWordCount } = useAppConfig().profile
const hasSearch = computed(() => props.words.length > searchableWordCount)
const foundWords = useWordSearch({ query: search, entries: () => props.words })
const countText = computed(() =>
  props.words.length === 1 ? '1 word' : `${props.words.length} words`,
)

watch(isOpen, (opens) => {
  // Not on closing, or the whole list would come back while the dialog leaves.
  if (opens) {
    search.value = ''
  }
})
</script>

<template>
  <UiDialog v-model:open="isOpen" :title="title" :description="countText">
    <template #trigger>
      <slot name="trigger" />
    </template>
    <div v-if="hasSearch" class="flex flex-col gap-1.5">
      <label :for="searchId">Search</label>
      <input
        data-action="search-word-list"
        :id="searchId"
        v-model="search"
        type="search"
        autocomplete="off"
        autocapitalize="off"
        spellcheck="false"
        maxlength="60"
        dir="auto"
        :lang="language"
        class="field w-full px-4"
      />
    </div>
    <p v-if="foundWords.length === 0" role="status" class="text-(--ink-secondary)">
      No word matches.
    </p>
    <DictionaryWordChipList
      v-else
      data-view="word-list"
      :words="foundWords"
      :kind="kind"
      tabindex="0"
      class="max-h-80 overflow-y-auto compact:max-h-40"
    />
  </UiDialog>
</template>
