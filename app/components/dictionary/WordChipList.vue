<script setup lang="ts">
import { uniqBy } from 'es-toolkit'
import { computed } from 'vue'

import type { PracticeWord } from '#shared/types/word'
import type { WordChipState } from '~/components/dictionary/word/WordChip.vue'

/** Look and tag of each kind of word. */
const KINDS: Record<'missed' | 'known', { state: WordChipState; action: string }> = {
  missed: { state: 'skipped', action: 'open-skipped-word' },
  known: { state: 'plain', action: 'open-known-word' },
}

export type ChipWord = Pick<PracticeWord, 'word' | 'language'> &
  Partial<Pick<PracticeWord, 'gloss'>>

export interface WordChipListProps {
  /** Words to show. */
  words: ChipWord[]
  /** Whether the person missed the words or knows them. @default 'missed' */
  kind?: keyof typeof KINDS
}

const emit = defineEmits<{
  picked: [word: ChipWord]
}>()

const props = withDefaults(defineProps<WordChipListProps>(), {
  kind: 'missed',
})

const look = computed(() => KINDS[props.kind])
const items = computed(() => uniqBy(props.words, (item) => `${item.language}:${item.word}`))
</script>

<template>
  <ul class="flex flex-wrap gap-2">
    <li v-for="item in items" :key="`${item.language}:${item.word}`">
      <DictionaryWordChip
        :data-action="look.action"
        :data-value="item.word"
        :state="look.state"
        is-pressable
        class="press gap-2 transition hover:border-current"
        @click="emit('picked', item)"
      >
        <bdi :lang="item.language">{{ item.word }}</bdi>
        <span v-if="item.gloss" data-view="gloss" class="font-normal text-(--ink-secondary)">{{
          item.gloss
        }}</span>
      </DictionaryWordChip>
    </li>
  </ul>
</template>
