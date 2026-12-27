<script setup lang="ts">
import { uniqBy } from 'es-toolkit'
import { stringify } from 'es-toolkit/query-string'
import { computed } from 'vue'

import type { PracticeWord } from '#shared/types/word'

/** Looks and tag of each kind of word. */
const KINDS = {
  missed: {
    chip: 'bg-(--accent-soft) hover:border-(--accent)',
    word: 'text-(--accent)',
    action: 'open-skipped-word',
  },
  known: {
    chip: 'bg-(--surface-subtle) hover:border-(--border-strong)',
    word: '',
    action: 'open-known-word',
  },
}

export interface WordChipListProps {
  /** Words to show. Each opens its meaning. */
  words: (Pick<PracticeWord, 'word' | 'language'> & Partial<Pick<PracticeWord, 'gloss'>>)[]
  /** Whether the person missed the words or knows them. @default 'missed' */
  kind?: 'missed' | 'known'
}

const props = withDefaults(defineProps<WordChipListProps>(), {
  kind: 'missed',
})

const look = computed(() => KINDS[props.kind])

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
        :data-action="look.action"
        :data-value="item.word"
        :to="item.path"
        class="flex min-h-11 press items-center gap-2 rounded-2xl border border-transparent px-3 transition"
        :class="look.chip"
      >
        <bdi class="font-medium" :class="look.word" :lang="item.language">{{ item.word }}</bdi>
        <span v-if="item.gloss" class="text-(--ink-secondary)">{{ item.gloss }}</span>
      </NuxtLink>
    </li>
  </ul>
</template>
