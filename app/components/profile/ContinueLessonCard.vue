<script setup lang="ts">
import { computed } from 'vue'
import type { LocalAccount, PracticeSessionRecord } from '~~/shared/types/account'

import { formatPracticePath } from '~/utils/practiceRoute'
import { formatRelativeTime } from '~/utils/time'

export interface ContinueLessonCardProps {
  /** Active on-device account. */
  account: LocalAccount
  /** Most recently updated practice session, if any. */
  latestSession: PracticeSessionRecord | null
}

const props = defineProps<ContinueLessonCardProps>()

const practiceHref = computed(() =>
  formatPracticePath(props.account.targetLanguage, props.account.cefrLevel),
)

const headingText = computed(() => {
  if (props.latestSession) return props.latestSession.storyTitle
  return `${props.account.targetLanguage.toUpperCase()} · ${props.account.cefrLevel}`
})

const progressMeta = computed(() => {
  const latest = props.latestSession
  if (!latest) return ''
  const sentenceNumber = Math.min(latest.sentenceIndex + 1, latest.sentenceCount)
  const updatedLabel = formatRelativeTime(latest.updatedAtMs)
  return `${latest.language.toUpperCase()} · ${latest.level} · Sentence ${sentenceNumber} of ${latest.sentenceCount} · ${updatedLabel}`
})

const actionLabel = computed(() => {
  const latest = props.latestSession
  if (!latest) return 'Start your first story'
  return latest.completed ? 'Practice again' : 'Continue lesson'
})
</script>

<template>
  <section aria-label="Continue lesson" class="flex flex-col gap-4">
    <h2 class="text-2xl font-medium tracking-tight">Current lesson</h2>
    <div
      class="flex flex-col gap-5 rounded-xl border border-(--border-subtle) bg-(--surface-elevated) p-6 sm:flex-row sm:items-center sm:justify-between"
    >
      <div class="flex flex-col gap-1">
        <p class="text-2xl font-medium tracking-tight">{{ headingText }}</p>
        <p v-if="progressMeta" class="text-base text-(--ink-secondary) tabular-nums">
          {{ progressMeta }}
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <UiButton variant="primary" :to="practiceHref">
          <span>{{ actionLabel }}</span>
          <Icon name="lucide:arrow-right" class="size-4" aria-hidden="true" />
        </UiButton>
        <UiButton variant="secondary" :to="`/onboarding/${account.targetLanguage}`">
          Change level
        </UiButton>
      </div>
    </div>
  </section>
</template>
