<script setup lang="ts">
import { computed } from 'vue'
import { ENGLISH } from '~~/shared/data/languages'

import { useDictionary } from '~/composables/useDictionary'

const CHIP_CLASS =
  'flex min-h-11 items-center gap-2 rounded-2xl border border-transparent bg-(--accent-soft) px-3 transition-colors hover:border-(--accent)'

interface SkippedWord {
  /** Word that was skipped. */
  word: string
  /** Short English meaning, or an empty string. */
  gloss: string
  /** ISO 639-1 language code. */
  language: string
}

export interface SkippedWordListProps {
  /** Words to show. Each opens its meaning. */
  words: SkippedWord[]
}

const props = defineProps<SkippedWordListProps>()

const dictionary = useDictionary()

const items = computed(() => {
  const byKey = new Map(props.words.map((item) => [`${item.language}:${item.word}`, item]))
  return Array.from(byKey, ([key, item]) => ({
    ...item,
    key,
    // The dictionary page has no English word list, so these open in a panel.
    isEnglish: item.language === ENGLISH.code,
    path: `/dictionary?lang=${item.language}&word=${encodeURIComponent(item.word)}`,
  }))
})
</script>

<template>
  <ul class="flex flex-wrap gap-2">
    <li v-for="item in items" :key="item.key">
      <button
        v-if="item.isEnglish"
        data-action="open-skipped-word"
        :data-value="item.word"
        type="button"
        :class="CHIP_CLASS"
        :lang="item.language"
        class="font-medium text-(--accent)"
        @click="dictionary.open(item)"
      >
        {{ item.word }}
      </button>
      <NuxtLink
        v-else
        data-action="open-skipped-word"
        :data-value="item.word"
        :to="item.path"
        :class="CHIP_CLASS"
      >
        <bdi class="font-medium text-(--accent)" :lang="item.language">{{ item.word }}</bdi>
        <span v-if="item.gloss" class="text-(--ink-secondary)">{{ item.gloss }}</span>
      </NuxtLink>
    </li>
  </ul>
</template>
