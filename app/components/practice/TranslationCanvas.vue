<script setup lang="ts">
import { useFocus } from '@vueuse/core'
import { computed, nextTick, useId, useTemplateRef, watch } from 'vue'
import type { TargetWordToken, TextDirection } from '~~/shared/types/corpus'
import { formatWordKey } from '~~/shared/utils/word-key'

import type { WordTileState } from '~/components/practice/WordTile.vue'
import { useDictionary } from '~/composables/useDictionary'
import type { TranslationSession } from '~/composables/useTranslationSession'
import { useTypingInput } from '~/composables/useTypingInput'

export interface TranslationCanvasProps {
  /** Session to show. */
  session: TranslationSession
  /** Language name for screen readers. */
  languageLabel: string
  /** ISO 639-1 language code of the words. */
  languageCode: string
  /** Reading direction of the words. @default 'ltr' */
  dir?: TextDirection
  /** Show how long upcoming words are. @default true */
  showWordSlots?: boolean
  /** Take the field out of use. @default false */
  isPaused?: boolean
  /** Use Tab to skip words instead of moving focus. Shift+Tab always moves focus. @default true */
  capturesTab?: boolean
  /** Tell people how to start while the field is not focused. @default true */
  hasHint?: boolean
}

const emit = defineEmits<{
  typed: [char: string]
  skipped: []
  peeked: []
  paused: []
}>()

const props = withDefaults(defineProps<TranslationCanvasProps>(), {
  dir: 'ltr',
  showWordSlots: true,
  isPaused: false,
  capturesTab: true,
  hasHint: true,
})

const dictionary = useDictionary()
const inputId = useId()
const inputRef = useTemplateRef('typingInput')
const tilesRef = useTemplateRef('tiles')
const { focused } = useFocus(inputRef)
const typing = useTypingInput({
  input: inputRef,
  onType: (char) => emit('typed', char),
  onLoneAlt: () => emit('peeked'),
  readActions: (event) => ({
    Escape: () => emit('paused'),
    Backspace: props.session.backspace,
    Enter: () => emit('typed', ' '),
    ...(props.capturesTab && !event.shiftKey && { Tab: () => emit('skipped') }),
  }),
})
const { composingText } = typing

const tiles = computed(() => {
  const { session } = props
  const skippedKeys = new Set(session.skippedKeys)

  return (session.activeSentence?.tokens ?? []).map((token) => {
    const key = formatWordKey(session.sentenceIndex, token.index)
    const state = readState(token, skippedKeys.has(key))
    const typed = {
      typedText: session.currentInput,
      composingText: composingText.value,
      hasTypo: session.hasTypoFlash,
      // A field that is taken out of use while focused reports no blur.
      hasCaret: focused.value && !props.isPaused,
    }
    // The state is part of the key, so a finished word appears as a new tile.
    return { key: `${key}:${state}`, token, state, ...(state === 'active' && typed) }
  })
})
const inputLabel = computed(() => `Type your ${props.languageLabel} translation`)

function readState(token: TargetWordToken, isSkipped: boolean): WordTileState {
  if (isSkipped) {
    return 'skipped'
  }
  if (props.session.isCompleted || token.index < props.session.wordIndex) {
    return 'completed'
  }
  return token.index === props.session.wordIndex ? 'active' : 'pending'
}

function lookUp(word: string) {
  dictionary.open({ word, language: props.languageCode })
}

function focusInput() {
  if (!props.isPaused) {
    inputRef.value?.focus({ preventScroll: true })
  }
}

watch(() => props.isPaused, focusInput, { flush: 'post' })

watch(
  () => [props.session.sentenceIndex, props.session.wordIndex],
  async () => {
    await nextTick()
    const activeTile = tilesRef.value?.querySelector('[data-active]')
    activeTile?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  },
)

defineExpose({ focusInput })
</script>

<template>
  <label :for="inputId" class="relative block cursor-text">
    <input
      ref="typingInput"
      data-action="type-word"
      :id="inputId"
      type="text"
      :disabled="isPaused"
      autocomplete="off"
      autocorrect="off"
      autocapitalize="off"
      spellcheck="false"
      :aria-label="inputLabel"
      class="peer absolute bottom-0 left-0 size-px opacity-0"
      @compositionstart="typing.onCompositionStart"
      @compositionupdate="typing.onCompositionUpdate"
      @compositionend="typing.onCompositionEnd"
      @input="typing.onInput"
      @keydown="typing.onKeydown"
      @keyup="typing.onKeyup"
    />

    <div
      ref="tiles"
      data-view="typed-sentence"
      class="flex flex-wrap gap-2"
      :lang="languageCode"
      :dir="dir"
    >
      <PracticeWordTile
        v-for="{ key, ...tile } in tiles"
        :key="key"
        v-bind="tile"
        :show-word-slots="showWordSlots"
        @picked="lookUp"
      />
    </div>

    <span v-if="hasHint" class="mt-4 block text-(--ink-secondary) peer-focus:invisible">
      Tap the words to start typing.
    </span>
  </label>
</template>
