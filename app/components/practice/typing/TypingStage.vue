<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed, onMounted, onUnmounted, useTemplateRef, watch } from 'vue'

import { ENGLISH } from '#shared/data/languages'
import type { PlayableText } from '#shared/types/corpus'
import type { TextWord } from '#shared/types/word'
import { useCompletionSound } from '~/composables/page/useCompletionSound'
import { useConfetti } from '~/composables/page/useConfetti'
import { useBehaviorStore } from '~/practice/stores/session/behavior'
import { useSessionStore } from '~/practice/stores/session/session'
import { useTimerStore } from '~/practice/stores/session/timer'
import { useTypingStore } from '~/practice/stores/typing'
import { useWordPanelStore } from '~/stores/dictionary/word-panel'
import { useSettingsStore } from '~/stores/profile/settings'
import { findSupportedLanguage } from '~/utils/languages'

export interface TypingStageProps {
  /** Text being typed. */
  text: PlayableText
}

interface SkipButton {
  action: string
  label: string
  variant: 'primary' | 'secondary'
}

const props = defineProps<TypingStageProps>()

const settings = useSettingsStore()
const wordPanel = useWordPanelStore()
const session = useSessionStore()
const timer = useTimerStore()
const typing = useTypingStore('session')
const { takesKeys } = storeToRefs(session)
const { praisedSentence } = storeToRefs(useBehaviorStore())

const canvasRef = useTemplateRef('canvas')
const { celebrate } = useConfetti(() => canvasRef.value?.findActiveTile())
const { playCompletion } = useCompletionSound()

// Undefined for English, which is not in the list of languages to practice.
const typedLanguage = computed(() => findSupportedLanguage(props.text.typed.language))
const typedName = computed(() => typedLanguage.value?.name ?? ENGLISH.name)
const accents = computed(() =>
  settings.strictAccents ? (typedLanguage.value?.accents ?? []) : [],
)

/** Follows the shown tiles, so the sentence to read changes when they do. */
const readIndex = computed(
  () => canvasRef.value?.shownSentenceIndex ?? typing.core.sentenceIndex,
)

const skipButton = computed<SkipButton>(() =>
  typing.core.isRevealed
    ? { action: 'next-sentence', label: 'Next', variant: 'primary' }
    : { action: 'skip-word', label: 'Skip word', variant: 'secondary' },
)

function insertAccent(char: string) {
  // The accent replaces the wrong letter that was typed for it.
  if (typing.core.letters.wrong) {
    typing.backspace()
  }
  session.type(char)
  canvasRef.value?.focusInput()
}

function openWord(word: Pick<TextWord, 'key' | 'word'>) {
  void wordPanel.open({ ...word, sentenceIndex: typing.core.sentenceIndex }, props.text)
}

function focusWords() {
  if (takesKeys.value) {
    canvasRef.value?.focusInput()
  }
}

watch(takesKeys, focusWords, { flush: 'post' })

// Runs before Vue redraws, because the confetti starts from the last tile of the finished
// sentence.
watch(
  praisedSentence,
  (sentence) => {
    if (sentence) {
      void celebrate({ particleCount: 6, spread: 70, startVelocity: 9, ticks: 70 })
      playCompletion().catch(() => {})
    }
  },
  { flush: 'sync' },
)

onMounted(focusWords)
// Also drops a lookup that is still running, so its answer opens nothing on the next page.
onUnmounted(wordPanel.close)
</script>

<template>
  <div
    class="my-auto flex flex-col gap-8 pb-8 compact:my-0 compact:min-h-0 compact:flex-1 compact:justify-center compact:gap-3 compact:pb-0"
  >
    <PracticeTypingSourceStoryPane
      :text="text"
      :active-sentence-index="readIndex"
      :is-leaving="canvasRef?.isLeaving"
    />
    <PracticeTypingCanvas
      ref="canvas"
      :typing="typing"
      :language-label="typedName"
      :language-code="text.typed.language"
      :dir="text.typed.dir"
      :show-word-slots="settings.showWordSlots"
      :is-paused="timer.isPaused"
      @typed="session.type"
      @skipped="typing.skip"
      @peeked="typing.peek"
      @picked="openWord"
      @paused="timer.pause"
    />
  </div>

  <div
    data-view="typing-tools"
    class="sticky bottom-3 z-10 flex shrink-0 flex-col gap-2 text-sm max-sm:panel max-sm:border max-sm:border-(--border-subtle) max-sm:p-2 max-sm:shadow-lg sm:text-base compact:mt-3"
  >
    <PracticeTypingAccentBar
      v-if="accents.length > 0"
      :characters="accents"
      :label="`${typedName} special characters`"
      @inserted="insertAccent"
    />
    <div class="flex gap-2">
      <UiButton
        :data-action="skipButton.action"
        :variant="skipButton.variant"
        button-class="flex-1 whitespace-nowrap max-sm:px-3 sm:flex-none"
        @mousedown.prevent
        @click="typing.skip"
      >
        <span>{{ skipButton.label }}</span>
        <UiKeyHint name="Tab" class="max-sm:hidden" />
      </UiButton>
      <UiButton
        data-action="show-letter"
        :disabled="typing.core.isRevealed"
        button-class="flex-1 whitespace-nowrap max-sm:order-1 max-sm:px-3 sm:mr-auto sm:flex-none"
        @mousedown.prevent
        @click="typing.peek"
      >
        <span>Show letter</span>
        <UiKeyHint name="Alt" class="max-sm:hidden" />
      </UiButton>
      <slot name="tools" />
    </div>
  </div>
</template>
