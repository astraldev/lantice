<script setup lang="ts">
import { computed } from 'vue'
import type { PracticeSessionRecord } from '~~/shared/types/account'

import { findSupportedLanguage, formatPracticePath } from '~/utils/practiceRoute'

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
  <ul class="divide-y divide-(--border-subtle) border-y border-(--border-subtle)">
    <li v-for="story in stories" :key="story.id">
      <NuxtLink
        :to="story.path"
        class="group flex min-h-16 flex-wrap items-center justify-between gap-x-4 py-2.5"
      >
        <span class="flex flex-col">
          <bdi
            class="font-medium underline-offset-4 group-hover:underline"
            :lang="story.language"
            >{{ story.title }}</bdi
          >
          <span class="text-sm text-(--ink-secondary)">{{ story.levelLabel }}</span>
        </span>
        <span class="text-sm text-(--ink-secondary)">{{ story.progressLabel }}</span>
      </NuxtLink>
    </li>
  </ul>
</template>
