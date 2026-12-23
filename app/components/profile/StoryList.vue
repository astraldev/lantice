<script setup lang="ts">
import { computed } from 'vue'

import { findSupportedLanguage, formatPracticePath } from '~/utils/practice/route'
import type { PracticeSessionRecord } from '~/utils/storage/snapshot'

export interface StoryListProps {
  /** Saved story progress, most recent first. */
  sessions: PracticeSessionRecord[]
}

const props = defineProps<StoryListProps>()

const stories = computed(() =>
  props.sessions.map((item) => ({
    id: item.id,
    title: item.storyTitle,
    language: item.language,
    path: formatPracticePath(item.language, item.level, item.storyId),
    levelLabel: `${findSupportedLanguage(item.language)?.name ?? item.language} ${item.level}`,
    progressLabel: item.completed
      ? 'Finished'
      : `Sentence ${item.sentenceIndex + 1} of ${item.sentenceCount}`,
  })),
)
</script>

<template>
  <ul class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
    <li v-for="story in stories" :key="story.id">
      <NuxtLink
        :to="story.path"
        class="flex h-full flex-col gap-3 rounded-2xl bg-(--surface-subtle) p-4 transition-colors hover:bg-(--border-subtle)"
      >
        <bdi class="font-medium" :lang="story.language">{{ story.title }}</bdi>
        <span class="mt-auto flex justify-between gap-3 text-sm text-(--ink-secondary)">
          <span>{{ story.levelLabel }}</span>
          <span>{{ story.progressLabel }}</span>
        </span>
      </NuxtLink>
    </li>
  </ul>
</template>
