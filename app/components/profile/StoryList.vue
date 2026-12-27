<script setup lang="ts">
import { computed } from 'vue'

import { ENGLISH } from '#shared/data/languages'
import type { ShareProgress } from '~/components/share/Card.vue'
import { calculateAccuracyPercent, splitStoryTime } from '~/practice/core/measures'
import { storyPaths } from '~/practice/routes/story-paths'
import { findSupportedLanguage } from '~/utils/languages'
import type { PracticeSessionRecord } from '~/utils/storage/profile/profile-schema'

export interface StoryListProps {
  /** Saved story progress, most recent first. Phones show the first three. */
  sessions: PracticeSessionRecord[]
}

const props = defineProps<StoryListProps>()

function formatLevelLabel(item: PracticeSessionRecord) {
  const name = findSupportedLanguage(item.language)?.name ?? item.language
  return item.direction === 'to-english'
    ? `${name} to ${ENGLISH.name}, ${item.level}`
    : `${name} ${item.level}`
}

function describeFinished(item: PracticeSessionRecord): ShareProgress {
  const { correctChars = 0, totalTypedChars = 0 } = item
  const accuracy = calculateAccuracyPercent({ correctChars, totalTypedChars })
  const name = findSupportedLanguage(item.language)?.name ?? item.language
  return {
    title: item.storyTitle,
    language: item.language,
    meta: `I translated this ${name} ${item.level} story`,
    stats: [
      {
        id: 'sentences',
        label: 'Sentences',
        parts: [{ value: item.sentenceCount, suffix: '' }],
      },
      { id: 'accuracy', label: 'Accuracy', parts: [{ value: accuracy, suffix: '%' }] },
      { id: 'time', label: 'Time', parts: splitStoryTime(item.activeDurationMs) },
    ],
    illustration: 'reading',
    path: storyPaths.typing(item),
  }
}

const stories = computed(() =>
  props.sessions.map((item) => ({
    id: item.id,
    storyId: item.storyId,
    title: item.storyTitle,
    language: item.language,
    path: storyPaths.typing(item),
    levelLabel: formatLevelLabel(item),
    shared: item.completed ? describeFinished(item) : undefined,
    progressLabel: item.completed
      ? 'Finished'
      : `Sentence ${item.sentenceIndex + 1} of ${item.sentenceCount}`,
  })),
)
</script>

<template>
  <ul class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
    <li v-for="story in stories" :key="story.id" class="relative max-sm:nth-[n+4]:hidden">
      <NuxtLink
        data-action="open-recent-story"
        :data-value="story.storyId"
        :to="story.path"
        class="flex h-full flex-col gap-3 rounded-2xl bg-(--surface-subtle) p-4 transition hover:bg-(--border-subtle) active:bg-(--border-subtle)"
      >
        <bdi class="pr-10 font-medium" :lang="story.language">{{ story.title }}</bdi>
        <span class="mt-auto flex justify-between gap-3 text-sm text-(--ink-secondary)">
          <span>{{ story.levelLabel }}</span>
          <span>{{ story.progressLabel }}</span>
        </span>
      </NuxtLink>
      <div v-if="story.shared" class="absolute top-1.5 right-1.5">
        <ShareDialog v-bind="story.shared" is-icon-only />
      </div>
    </li>
  </ul>
</template>
