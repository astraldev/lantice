<script setup lang="ts">
import { useFocus, useMediaQuery } from '@vueuse/core'
import { computed, shallowRef, useId, useTemplateRef, watch } from 'vue'
import type { TextDirection } from '~~/shared/types/corpus'
import { formatWordKey } from '~~/shared/utils/word-key'

import type { WordTileState } from '~/components/practice/WordTile.vue'
import { useDictionary } from '~/composables/useDictionary'
import { useTileMotion } from '~/composables/useTileMotion'
import type { TranslationSession } from '~/composables/useTranslationSession'
import { useTypingInput } from '~/composables/useTypingInput'
import { useWordWindow } from '~/composables/useWordWindow'
import { useEffectsStore } from '~/stores/profile/effects'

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
  /** Height the words can take before some are folded away. @default undefined, which folds none */
  roomHeight?: number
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
  roomHeight: undefined,
})

const dictionary = useDictionary()
const effects = useEffectsStore()
const inputId = useId()
const inputRef = useTemplateRef('typingInput')
const tilesRef = useTemplateRef('tiles')
const frameRef = useTemplateRef('frame')
const { focused } = useFocus(inputRef)
const isTouch = useMediaQuery('(pointer: coarse)')

const typing = useTypingInput({
  input: inputRef,
  readText: () => props.session.currentInput + props.session.wrongLetter,
  // A Japanese keyboard converts the text first, so its letters are not final yet.
  takesComposed: () => isTouch.value && props.languageCode !== 'ja',
  onType: (char) => emit('typed', char),
  onErase: props.session.backspace,
  onLoneAlt: () => emit('peeked'),
  readActions: (event) => ({
    Escape: () => emit('paused'),
    Enter: () => emit('typed', ' '),
    ...(props.capturesTab && !event.shiftKey && { Tab: () => emit('skipped') }),
  }),
})
const { composingText } = typing

/** Sentence whose earlier words were asked for. */
const earlierSentence = shallowRef<number>()

const tiles = computed(() => {
  const { session } = props
  const skippedKeys = new Set(session.skippedKeys)

  return session.activeTokens.map((token, position) => {
    const key = formatWordKey(session.sentenceIndex, token.key)
    const state = readState(position, skippedKeys.has(key))
    const shown = state === 'active' ? { ...token, text: session.activeSpelling } : token
    const typed = {
      typedText: session.currentInput,
      composingText: composingText.value,
      wrongLetter: session.wrongLetter,
      hasTypo: session.hasTypoFlash,
      // A field that is taken out of use while focused reports no blur.
      hasCaret: focused.value && !props.isPaused,
    }
    // The state is part of the key, so a finished word is a new tile with the same layout id.
    return {
      key: `${key}:${state}`,
      'data-layout-id': key,
      token: shown,
      state,
      ...(state === 'active' && typed),
    }
  })
})

interface CanvasView {
  sentenceIndex: number
  tiles: typeof tiles.value
  /** Earlier words are folded away. */
  hasEarlier: boolean
  /** Later words that are folded away. */
  wordsLeft: number
}

/** The sentence that was just finished, while its words go out. */
const leavingView = shallowRef<CanvasView>()

const shownRange = useWordWindow({
  tiles: tilesRef,
  // The next words are measured once they are drawn.
  ids: () => (leavingView.value ? [] : tiles.value.map((tile) => tile['data-layout-id'])),
  active: () => props.session.wordIndex,
  height: () => props.roomHeight,
  showsEarlier: () => earlierSentence.value === props.session.sentenceIndex,
})
const view = computed<CanvasView>(
  () =>
    leavingView.value ?? {
      sentenceIndex: props.session.sentenceIndex,
      tiles: tiles.value.slice(shownRange.value.start, shownRange.value.end),
      hasEarlier: shownRange.value.start > 0,
      wordsLeft: tiles.value.length - shownRange.value.end,
    },
)
const isLeaving = computed(() => leavingView.value !== undefined)

const inputLabel = computed(() => `Type your ${props.languageLabel} translation`)

useTileMotion({
  frame: frameRef,
  tiles: tilesRef,
  isLeaving: () => isLeaving.value,
  session: () => props.session,
  onLeft: () => {
    leavingView.value = undefined
  },
})

function readState(position: number, isSkipped: boolean): WordTileState {
  if (isSkipped) {
    return 'skipped'
  }
  if (props.session.isCompleted || position < props.session.wordIndex) {
    return 'completed'
  }
  return position === props.session.wordIndex ? 'active' : 'pending'
}

function showEarlier() {
  earlierSentence.value = props.session.sentenceIndex
}

function lookUp(word: string) {
  dictionary.open({ word, language: props.languageCode })
}

function focusInput() {
  if (!props.isPaused) {
    inputRef.value?.focus({ preventScroll: true })
  }
}

function findActiveTile() {
  return tilesRef.value?.querySelector<HTMLElement>('[data-active]')
}

watch([() => props.session.activeSentence, view], ([current], [previous, finished]) => {
  // A story that starts over leaves words untyped, and those were not finished.
  const isFinished = finished.tiles.every((tile) => tile.state !== 'pending')
  if (current === previous || isLeaving.value || !isFinished || effects.isReduced) {
    return
  }
  leavingView.value = {
    ...finished,
    tiles: finished.tiles.map((tile) =>
      tile.state === 'active' ? { ...tile, state: 'completed' } : tile,
    ),
  }
})
watch(() => props.isPaused, focusInput, { flush: 'post' })

defineExpose({ focusInput, findActiveTile, view, isLeaving })
</script>

<template>
  <label
    ref="frame"
    :for="inputId"
    class="relative block cursor-text compact:min-h-12 compact:shrink compact:overflow-y-auto"
  >
    <!-- Fixed to the window, so a phone never scrolls the page to show its caret. -->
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
      enterkeyhint="next"
      :aria-label="inputLabel"
      class="peer fixed top-0 left-0 size-px opacity-0"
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
      :data-leaving="isLeaving || undefined"
      class="flex flex-wrap gap-2 data-leaving:*:animate-none compact:gap-1.5"
      :lang="languageCode"
      :dir="dir"
    >
      <button
        v-if="view.hasEarlier"
        data-action="show-earlier"
        type="button"
        class="word-box bg-(--surface-subtle) text-sm text-(--ink-secondary) transition hover:text-(--ink-primary)"
        @mousedown.prevent
        @click="showEarlier"
      >
        See previous
      </button>
      <PracticeWordTile
        v-for="{ key, ...tile } in view.tiles"
        :key="key"
        v-bind="tile"
        :show-word-slots="showWordSlots"
        @picked="lookUp"
      />
      <span
        v-if="view.wordsLeft > 0"
        data-view="words-left"
        dir="ltr"
        :data-amount="view.wordsLeft"
        class="word-box border border-dashed border-(--border-subtle) text-sm text-(--ink-secondary)"
      >
        +{{ view.wordsLeft }}<span class="sr-only"> more words</span>
      </span>
    </div>

    <span
      v-if="hasHint"
      class="mt-4 block text-(--ink-secondary) peer-focus:invisible compact:peer-focus:hidden"
    >
      Tap the words to start typing.
    </span>
  </label>
</template>
