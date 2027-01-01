<script setup lang="ts">
import { computed, onUnmounted } from 'vue'

import type { PlayableStory } from '#shared/types/corpus'
import type { TextWord } from '#shared/types/word'
import { formatWordKey, readSourceKey } from '#shared/utils/word-key'
import { useWordPanelStore } from '~/stores/dictionary/word-panel'

export interface StoryReviewProps {
  /** Finished story. */
  story: PlayableStory
  /** Skipped word keys in `${sentenceIndex}:${wordIndex}` format. */
  skippedKeys: readonly string[]
}

const props = defineProps<StoryReviewProps>()

const wordPanel = useWordPanelStore()

const sentences = computed(() => {
  const skipped = new Set(props.skippedKeys.map(readSourceKey))
  return props.story.sentences.map((sentence) => ({
    index: sentence.index,
    sourceText: sentence.sourceText,
    words: sentence.tokens.map((token) => {
      const key = formatWordKey(sentence.index, token.index)
      return {
        key,
        word: token.text,
        sentenceIndex: sentence.index,
        text: `${token.leadingPunct ?? ''}${token.text}${token.trailingPunct ?? ''}`,
        isSkipped: skipped.has(key),
      }
    }),
  }))
})

function openWord(word: Omit<TextWord, 'gloss'>) {
  void wordPanel.open(word, props.story)
}

// Also drops a lookup that is still running, so its answer opens nothing on the next page.
onUnmounted(wordPanel.close)
</script>

<template>
  <div data-view="story-review" class="flex flex-col gap-8">
    <h3 class="text-2xl font-semibold tracking-tight">Your story</h3>
    <ol class="flex max-w-[65ch] flex-col gap-8">
      <li v-for="sentence in sentences" :key="sentence.index" class="flex flex-col gap-2">
        <p class="text-lg leading-relaxed" :lang="story.typed.language" :dir="story.typed.dir">
          <template v-for="word in sentence.words" :key="word.key">
            <DictionaryWordChip
              v-if="word.isSkipped"
              data-action="open-review-word"
              :data-value="word.word"
              state="skipped"
              layout="inline"
              is-pressable
              @click="openWord(word)"
              >{{ word.text }}</DictionaryWordChip
            >
            <template v-else>{{ word.text }}</template>
            {{ ' ' }}
          </template>
        </p>
        <p
          class="text-(--ink-secondary) italic"
          :lang="story.read.language"
          :dir="story.read.dir"
        >
          {{ sentence.sourceText }}
        </p>
      </li>
    </ol>
    <CourseStoryCredit :source="story.source" />
  </div>
</template>
