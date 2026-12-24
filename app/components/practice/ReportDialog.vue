<script setup lang="ts">
import { computed, ref, shallowRef } from 'vue'
import { PROBLEM_KINDS, PROBLEM_REPORT_LIMITS } from '~~/shared/data/problem-report'
import type { ProblemKind, ProblemReport } from '~~/shared/data/problem-report'

/** The place in a story that a report is about. */
export type ReportPlace = Pick<
  ProblemReport,
  'storyId' | 'direction' | 'sentence' | 'word' | 'expected' | 'typed'
>

export interface ReportDialogProps {
  /** Where the person is in the story. */
  place: ReportPlace
}

const KIND_LABELS: Record<ProblemKind, string> = {
  'answer-should-count': 'My answer should count',
  'translation-wrong': 'The translation is wrong',
  other: 'Something else',
}

const isOpen = defineModel<boolean>('open', { default: false })

const props = defineProps<ReportDialogProps>()

const { version, commit } = useRuntimeConfig().public
const { $recentErrors } = useNuxtApp()

const kind = shallowRef<ProblemKind>('answer-should-count')
const note = ref('')
/** Sentence of the last report, so it is not sent twice. */
const sentPlace = ref('')
const isSending = shallowRef(false)
const hasFailed = shallowRef(false)

const kinds = PROBLEM_KINDS.map((id) => ({ id, label: KIND_LABELS[id] }))
const placeKey = computed(() => `${props.place.storyId}:${props.place.sentence}`)
const isSent = computed(() => sentPlace.value === placeKey.value)
const buttonLabel = computed(() => (isSent.value ? 'Problem reported' : 'Report a problem'))
const buttonIcon = computed(() => (isSent.value ? 'lucide:check' : 'lucide:flag'))
const buttonState = computed(() => (isSent.value ? 'sent' : undefined))

async function send() {
  isSending.value = true
  hasFailed.value = false
  const report: ProblemReport = {
    ...props.place,
    kind: kind.value,
    note: note.value.trim(),
    version: commit ? `${version} (${commit.slice(0, 7)})` : version,
    userAgent: navigator.userAgent,
    errors: $recentErrors.list(),
  }
  try {
    await $fetch('/api/reports', { method: 'POST', body: report })
    sentPlace.value = placeKey.value
    note.value = ''
    isOpen.value = false
  } catch {
    hasFailed.value = true
  } finally {
    isSending.value = false
  }
}
</script>

<template>
  <UiDialog
    v-model:open="isOpen"
    title="Report a problem"
    description="What is wrong with this sentence?"
  >
    <template #trigger>
      <UiButton
        data-action="report-problem"
        :data-state="buttonState"
        :aria-label="buttonLabel"
        :disabled="isSent"
        button-class="shrink-0 px-3.5"
        @mousedown.prevent
      >
        <Icon :name="buttonIcon" class="size-5" aria-hidden="true" />
      </UiButton>
    </template>

    <div role="radiogroup" aria-label="Problem" class="flex flex-col gap-2">
      <UiChoiceCard
        v-for="item in kinds"
        :key="item.id"
        data-action="pick-report-kind"
        :data-value="item.id"
        role="radio"
        :aria-checked="kind === item.id"
        :is-selected="kind === item.id"
        @click="kind = item.id"
      >
        {{ item.label }}
      </UiChoiceCard>
    </div>
    <textarea
      v-model="note"
      data-action="report-note"
      aria-label="Note"
      placeholder="Add a note if it helps"
      rows="3"
      :maxlength="PROBLEM_REPORT_LIMITS.noteChars"
      class="field w-full resize-none px-4 py-3"
    />
    <p v-if="hasFailed" role="alert" class="text-(--error)">
      It didn't send. Check your connection and try again.
    </p>
    <UiButton data-action="send-report" variant="primary" :disabled="isSending" @click="send">
      Send
    </UiButton>
  </UiDialog>
</template>
