<script setup lang="ts">
import { computed } from 'vue'
import type { Story } from '~~/shared/types/corpus'
import { formatWordKey } from '~~/shared/utils/word-key'

export interface StoryReviewProps {
  /** Completed story with aligned sentences. */
  story: Story
  /** Skipped word keys in `${sentenceIndex}:${wordIndex}` format. */
  skippedKeys: string[]
}

const props = defineProps<StoryReviewProps>()

const sentences = computed(() => {
  const skipped = new Set(props.skippedKeys)
  return props.story.sentences.map((sentence) => ({
    index: sentence.index,
    sourceText: sentence.sourceText,
    words: sentence.tokens.map((token) => {
      const isSkipped = skipped.has(formatWordKey(sentence.index, token.index))
      return {
        index: token.index,
        text: `${token.leadingPunct ?? ''}${token.text}${token.trailingPunct ?? ''}`,
        tag: isSkipped ? 'mark' : 'span',
      }
    }),
  }))
})
</script>

<template>
  <div class="flex flex-col gap-5 panel p-6 sm:p-9">
    <h3 class="text-2xl font-semibold tracking-tight">The whole story</h3>
    <ol class="flex max-w-[65ch] flex-col gap-8">
      <li v-for="sentence in sentences" :key="sentence.index" class="flex flex-col gap-2">
        <p
          class="text-lg leading-relaxed [&_mark]:rounded-md [&_mark]:bg-(--accent-primary-soft) [&_mark]:px-1 [&_mark]:text-(--accent-primary)"
          :lang="story.language"
          :dir="story.dir"
        >
          <template v-for="word in sentence.words" :key="word.index">
            <component :is="word.tag">{{ word.text }}</component>
            {{ ' ' }}
          </template>
        </p>
        <p class="text-(--ink-secondary) italic">{{ sentence.sourceText }}</p>
      </li>
    </ol>
    <p class="text-(--ink-secondary)">
      Story from
      <a
        :href="story.source.attributionUrl"
        target="_blank"
        rel="noopener noreferrer"
        class="underline underline-offset-4"
        >{{ story.source.dataset }}</a>, {{ story.source.license }}
    </p>
  </div>
</template>
