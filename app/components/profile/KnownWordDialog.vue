<script setup lang="ts">
import { computed, shallowRef, watch } from 'vue'

import type { WordIndex } from '#shared/types/corpus'
import { formatWordsPath } from '#shared/utils/corpus-paths'
import { useBrowserData } from '~/composables/useBrowserData'
import { useWordsStore } from '~/practice/stores/records/words'
import { findSupportedLanguage } from '~/utils/languages'

export interface KnownWordDialogProps {
  /** ISO 639-1 code of the language of the words. */
  language: string
}

const props = defineProps<KnownWordDialogProps>()

const wordsStore = useWordsStore()

const isOpen = shallowRef(false)

const languageName = computed(
  () => findSupportedLanguage(props.language)?.name ?? props.language,
)
const title = computed(() => `${languageName.value} words you know`)

/**
 * The words of the stories in their usual spelling. Typed words are saved in lower case, and
 * show so until this list has loaded. A name is in no list, so it stays in lower case.
 */
const { data: storyWords, execute: loadStoryWords } = useBrowserData(
  () => `story-words:${props.language}`,
  async () => {
    const index = await $fetch<WordIndex>(formatWordsPath(props.language))
    return index.words.map((entry) => entry.word)
  },
  { immediate: false, default: () => [] },
)

const words = computed(() => {
  const { language } = props
  const spellings = new Map(
    storyWords.value.map((word) => [word.toLocaleLowerCase(language), word]),
  )
  const collator = new Intl.Collator(language)
  return wordsStore.knownWords
    .filter((item) => item.language === language)
    .map((item) => ({ language, word: spellings.get(item.word) ?? item.word }))
    .toSorted((a, b) => collator.compare(a.word, b.word))
})

watch(isOpen, (opens) => {
  if (opens && storyWords.value.length === 0) {
    void loadStoryWords()
  }
})
</script>

<template>
  <ProfileWordListDialog
    v-model:open="isOpen"
    :title="title"
    :language="language"
    :words="words"
    kind="known"
  >
    <template #trigger>
      <button
        data-action="open-known-words"
        :data-value="language"
        type="button"
        :aria-label="title"
        class="ml-1 inline-flex align-middle text-(--ink-muted) transition after:absolute after:-inset-2 after:rounded-2xl hover:text-(--ink-primary)"
      >
        <Icon name="lucide:chevron-right" class="size-5" />
      </button>
    </template>
  </ProfileWordListDialog>
</template>
