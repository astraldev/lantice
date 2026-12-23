<script setup lang="ts">
import { computed } from 'vue'

export interface SkippedWord {
  /** Word in the target language. */
  word: string
  /** Short English meaning, or an empty string. */
  gloss: string
  /** ISO 639-1 language code. */
  language: string
}

export interface SkippedWordListProps {
  /** Words to show. Each links to its dictionary entry. */
  words: SkippedWord[]
}

const props = defineProps<SkippedWordListProps>()

const links = computed(() => {
  const byPath = new Map(
    props.words.map((item) => [
      `/dictionary?lang=${item.language}&word=${encodeURIComponent(item.word)}`,
      item,
    ]),
  )
  return Array.from(byPath, ([path, item]) => ({ ...item, path }))
})
</script>

<template>
  <ul class="flex flex-wrap gap-2">
    <li v-for="item in links" :key="item.path">
      <NuxtLink
        :to="item.path"
        class="flex min-h-11 items-center gap-2 rounded-xl border border-transparent bg-(--accent-primary-soft) px-3 transition-colors hover:border-(--accent-primary)"
      >
        <bdi class="font-medium text-(--accent-primary)" :lang="item.language">
          {{ item.word }}
        </bdi>
        <span v-if="item.gloss" class="text-(--ink-secondary)">{{ item.gloss }}</span>
      </NuxtLink>
    </li>
  </ul>
</template>
