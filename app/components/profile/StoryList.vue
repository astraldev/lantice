<script setup lang="ts">
import { computed } from 'vue'

import { ENGLISH } from '#shared/data/languages'
import { formatPracticePath } from '~/practice/route'
import { findSupportedLanguage } from '~/utils/languages'
import type { PracticeSessionRecord } from '~/utils/storage/profile/profile-schema'

export interface StoryListProps {
  /** Saved story progress, most recent first. */
  sessions: PracticeSessionRecord[]
}

const props = defineProps<StoryListProps>()

function formatLevelLabel(item: PracticeSessionRecord) {
  const name = findSupportedLanguage(item.language)?.name ?? item.language
  return item.direction === 'to-english'
    ? `${name} to ${ENGLISH.name}, ${item.level}`
    : `${name} ${item.level}`
}

const stories = computed(() =>
  props.sessions.map((item) => ({
    id: item.id,
    storyId: item.storyId,
    title: item.storyTitle,
    language: item.language,
    path: formatPracticePath(item),
    levelLabel: formatLevelLabel(item),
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
        data-action="open-recent-story"
        :data-value="story.storyId"
        :to="story.path"
        class="flex h-full flex-col gap-3 rounded-2xl bg-(--surface-subtle) p-4 transition hover:bg-(--border-subtle) active:bg-(--border-subtle)"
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
