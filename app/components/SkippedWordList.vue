<script setup lang="ts">
export interface SkippedWordDisplayItem {
  /** Unique list key. */
  key: string
  /** Canonical target-language word. */
  word: string
  /** Optional short gloss. */
  gloss: string
  /** Source sentence where the word was skipped. */
  sourceSentence: string
}

export interface SkippedWordListProps {
  /** Skipped words to display. */
  items: SkippedWordDisplayItem[]
  /** Message rendered when no skipped words exist. @default '' */
  emptyMessage?: string
}

withDefaults(defineProps<SkippedWordListProps>(), {
  emptyMessage: '',
})
</script>

<template>
  <p v-if="items.length === 0 && emptyMessage" class="text-base text-(--ink-secondary)">
    {{ emptyMessage }}
  </p>

  <ul v-else-if="items.length > 0" class="flex flex-col gap-2">
    <li
      v-for="item in items"
      :key="item.key"
      class="flex flex-col gap-1 border-b border-(--border-subtle) py-3 sm:flex-row sm:items-baseline sm:justify-between"
    >
      <span class="text-xl font-medium text-(--state-skipped)">
        {{ item.word }}
        <span v-if="item.gloss" class="ml-2 text-base font-normal text-(--ink-secondary)">
          {{ item.gloss }}
        </span>
      </span>
      <span class="text-base text-(--ink-secondary)">{{ item.sourceSentence }}</span>
    </li>
  </ul>
</template>
