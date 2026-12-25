<script setup lang="ts">
import { uniqBy } from 'es-toolkit'
import { stringify } from 'es-toolkit/query-string'
import { computed } from 'vue'

import type { PracticeWord } from '#shared/types/word'

export interface SkippedWordListProps {
  /** Words to show. Each opens its meaning. */
  words: Pick<PracticeWord, 'word' | 'gloss' | 'language'>[]
}

const props = defineProps<SkippedWordListProps>()

const items = computed(() => {
  const keyed = props.words.map((item) => ({
    ...item,
    key: `${item.language}:${item.word}`,
    path: `/dictionary${stringify({ lang: item.language, word: item.word })}`,
  }))
  return uniqBy(keyed, (item) => item.key)
})
</script>

<template>
  <ul class="flex flex-wrap gap-2">
    <li v-for="item in items" :key="item.key">
      <NuxtLink
        data-action="open-skipped-word"
        :data-value="item.word"
        :to="item.path"
        class="flex min-h-11 press items-center gap-2 rounded-2xl border border-transparent bg-(--accent-soft) px-3 transition hover:border-(--accent)"
      >
        <bdi class="font-medium text-(--accent)" :lang="item.language">{{ item.word }}</bdi>
        <span v-if="item.gloss" class="text-(--ink-secondary)">{{ item.gloss }}</span>
      </NuxtLink>
    </li>
  </ul>
</template>
