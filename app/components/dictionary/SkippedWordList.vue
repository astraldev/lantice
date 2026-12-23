<script setup lang="ts">
import { computed } from 'vue'

export interface SkippedWordDisplayItem {
  /** Unique list key. */
  key: string
  /** Canonical target-language word. */
  word: string
  /** Optional short gloss. */
  gloss: string
  /** Source sentence where the word was skipped. */
  sourceSentence: string
  /** ISO 639-1 language code. */
  language: string
}

export interface SkippedWordListProps {
  /** Skipped words to display, grouped under the sentence they came from. */
  items: SkippedWordDisplayItem[]
}

const props = defineProps<SkippedWordListProps>()

const groups = computed(() => {
  const bySentence = new Map<string, SkippedWordDisplayItem[]>()
  for (const item of props.items) {
    const group = bySentence.get(item.sourceSentence)
    if (group) group.push(item)
    else bySentence.set(item.sourceSentence, [item])
  }
  return [...bySentence].map(([sentence, words]) => ({
    sentence,
    words: words.map((item) => ({
      ...item,
      path: `/dictionary?lang=${item.language}&word=${encodeURIComponent(item.word)}`,
    })),
  }))
})
</script>

<template>
  <ul class="flex flex-col gap-6">
    <li v-for="group in groups" :key="group.sentence" class="flex flex-col gap-2.5">
      <p class="max-w-[65ch] text-(--ink-secondary)">{{ group.sentence }}</p>
      <ul class="flex flex-wrap gap-x-2 gap-y-2">
        <li v-for="item in group.words" :key="item.key">
          <NuxtLink
            :to="item.path"
            class="flex min-h-11 items-center gap-2 rounded-xl border-2 border-transparent bg-(--accent-primary-soft) px-3 transition-colors hover:border-(--accent-primary)"
          >
            <bdi class="text-lg font-medium text-(--accent-primary)" :lang="item.language">
              {{ item.word }}
            </bdi>
            <span v-if="item.gloss" class="text-(--ink-secondary)">{{ item.gloss }}</span>
          </NuxtLink>
        </li>
      </ul>
    </li>
  </ul>
</template>
