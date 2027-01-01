<script setup lang="ts">
import { useMediaQuery, useResizeObserver } from '@vueuse/core'
import { computed, nextTick, shallowRef, useId, useTemplateRef, watch } from 'vue'

import type { TextDirection } from '#shared/types/corpus'
import type { TextWord } from '#shared/types/word'
import { formatWordKey } from '#shared/utils/word-key'
import type { WordTileState } from '~/components/practice/typing/canvas/WordTile.vue'
import type { TypingStore } from '~/practice/stores/typing'
import { enterSentence, leaveSentence } from '~/practice/typing/sentence-motion'
import { useTypingInput } from '~/practice/typing/useTypingInput'
import { useWordWindow } from '~/practice/typing/useWordWindow'

export interface TypingCanvasProps {
  /** Typing store whose words are shown. */
  typing: TypingStore
  /** Language name for screen readers. */
  languageLabel: string
  /** ISO 639-1 language code of the words. */
  languageCode: string
  /** Reading direction of the words. @default 'ltr' */
  dir?: TextDirection
  /** Shows a slot as wide as each word that is still to type. @default true */
  showWordSlots?: boolean
  /** Disables the typing field. @default false */
  isPaused?: boolean
  /**
   * Part of a page that scrolls. A phone keyboard brings the words into view, Tab moves the focus
   * instead of skipping a word, and no hint shows how to start. @default false
   */
  isEmbedded?: boolean
}

const emit = defineEmits<{
  typed: [char: string]
  skipped: []
  peeked: []
  paused: []
  /** A finished word was tapped. */
  picked: [word: Pick<TextWord, 'key' | 'word'>]
}>()

const props = withDefaults(defineProps<TypingCanvasProps>(), {
  dir: 'ltr',
  showWordSlots: true,
  isPaused: false,
  isEmbedded: false,
})

const { tileMorph } = useAppConfig().typing
const inputId = useId()
const inputRef = useTemplateRef('typingInput')
const sentenceRef = useTemplateRef<{ $el: HTMLElement }>('sentence')
const tilesRef = computed(() => sentenceRef.value?.$el ?? null)
const frameRef = useTemplateRef('frame')
const isFocused = shallowRef(false)
const isTouch = useMediaQuery('(pointer: coarse)')

// A phone scrolls the page to bring the focused field into view. Fixed to the window, the field
// keeps the page still.
const inputClass = computed(() =>
  props.isEmbedded
    ? 'pointer-events-none absolute inset-0 size-full'
    : 'fixed top-0 left-0 size-px',
)

const field = useTypingInput({
  input: inputRef,
  readText: () => props.typing.core.letters.typed + props.typing.core.letters.wrong,
  // A Japanese keyboard turns the typed letters into kanji at the end, so they do not count
  // before.
  takesComposed: () => isTouch.value && props.languageCode !== 'ja',
  onType: (char) => emit('typed', char),
  onErase: props.typing.backspace,
  onLoneAlt: () => emit('peeked'),
  readActions: (event) => ({
    Escape: () => emit('paused'),
    Enter: () => emit('typed', ' '),
    ...(!props.isEmbedded && !event.shiftKey && { Tab: () => emit('skipped') }),
  }),
})
const { composingText } = field

/** Key of the sentence in which "See previous" was pressed. */
const earlierSentence = shallowRef<string>()

/** Names the sentence. The phrases on the home page all have position 0. */
const sentenceKey = computed(() => {
  const { sentenceIndex, activeSentence } = props.typing.core
  return `${sentenceIndex}:${activeSentence?.sourceText}`
})

const tiles = computed(() => {
  const skippedKeys = new Set(props.typing.core.skippedKeys)

  return props.typing.core.activeTokens.map((token, position) => {
    const key = formatWordKey(props.typing.core.sentenceIndex, token.key)
    const state = readState(position, skippedKeys.has(key))
    const shown =
      state === 'active' ? { ...token, text: props.typing.core.activeSpelling } : token
    const typed = {
      typedText: props.typing.core.letters.typed,
      composingText: composingText.value,
      wrongLetter: props.typing.core.letters.wrong,
      hasTypo: props.typing.hasTypoFlash,
      // Disabling a focused field fires no blur event, so `isFocused` stays true.
      hasCaret: isFocused.value && !props.isPaused,
    }
    // The key changes with the state, so Vue draws a new tile. The layout id stays, so the
    // tile still slides.
    return {
      key: `${key}:${state}`,
      wordKey: key,
      'data-layout-id': `${sentenceKey.value}:${token.key}`,
      token: shown,
      state,
      ...(state === 'active' && typed),
    }
  })
})

const shownRange = useWordWindow({
  frame: frameRef,
  tiles: tilesRef,
  ids: () => tiles.value.map((tile) => tile['data-layout-id']),
  active: () => props.typing.core.wordIndex,
  letters: () => props.typing.core.letters.typed + props.typing.core.letters.wrong,
  showsEarlier: () => earlierSentence.value === sentenceKey.value,
})
const view = computed(() => ({
  tiles: tiles.value.slice(shownRange.value.start, shownRange.value.end),
  /** True when words before the shown ones are hidden. */
  hasEarlier: shownRange.value.start > 0,
  /** Number of hidden words after the shown ones. */
  wordsLeft: tiles.value.length - shownRange.value.end,
}))
/** Other wording that is being typed. Its tile has another size. */
const alternativeSpelling = computed(() => {
  const { activeSpelling, activeTokens, wordIndex } = props.typing.core
  return activeSpelling === activeTokens[wordIndex]?.text ? '' : activeSpelling
})

/** Follows the shown tiles, so what depends on it changes when they do. */
const shownSentenceIndex = shallowRef(props.typing.core.sentenceIndex)
const isLeaving = shallowRef(false)

const inputLabel = computed(() => `Type your ${props.languageLabel} translation`)

function readState(position: number, isSkipped: boolean): WordTileState {
  if (isSkipped) {
    return 'skipped'
  }
  const { isCompleted, wordIndex } = props.typing.core
  if (!props.typing.core.isAsked(position)) {
    return 'given'
  }
  if (isCompleted || position < wordIndex) {
    return 'completed'
  }
  return position === wordIndex ? 'active' : 'pending'
}

function showEarlier() {
  earlierSentence.value = sentenceKey.value
}

function focusInput() {
  if (!props.isPaused) {
    inputRef.value?.focus({ preventScroll: true })
  }
}

function findActiveTile() {
  return tilesRef.value?.querySelector<HTMLElement>('[data-active]')
}

function showSentence() {
  isLeaving.value = false
  shownSentenceIndex.value = props.typing.core.sentenceIndex
}

/** Scroll to the word being typed. */
async function revealActiveTile() {
  await nextTick()
  const frame = frameRef.value
  const tile = findActiveTile()
  if (!frame || !tile) {
    return
  }
  if (getComputedStyle(frame).overflowY === 'visible') {
    tile.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    return
  }
  // Runs even when nothing has to move, because it stops a smooth scroll that is still going.
  const lowest = Math.max(
    frame.scrollTop,
    tile.offsetTop + tile.offsetHeight - frame.clientHeight,
  )
  frame.scrollTo({ top: Math.min(tile.offsetTop, lowest), behavior: 'smooth' })
}

watch(
  [() => props.typing.core.sentenceIndex, () => props.typing.core.wordIndex],
  revealActiveTile,
)
useResizeObserver(frameRef, revealActiveTile)
watch(sentenceKey, () => {
  isLeaving.value = true
})
watch(() => props.isPaused, focusInput, { flush: 'post' })

defineExpose({ focusInput, findActiveTile, shownSentenceIndex, isLeaving })
</script>

<template>
  <label
    ref="frame"
    :for="inputId"
    class="relative block cursor-text compact:min-h-12 compact:shrink compact:overflow-y-auto"
  >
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
      :class="inputClass"
      class="peer opacity-0"
      @focus="isFocused = true"
      @blur="isFocused = false"
      @compositionstart="field.onCompositionStart"
      @compositionupdate="field.onCompositionUpdate"
      @compositionend="field.onCompositionEnd"
      @input="field.onInput"
      @keydown="field.onKeydown"
      @keyup="field.onKeyup"
    />

    <Transition
      mode="out-in"
      leave-active-class="is-leaving"
      @leave="leaveSentence"
      @after-leave="showSentence"
      @enter="enterSentence"
    >
      <AnimeLayoutGroup
        ref="sentence"
        :key="sentenceKey"
        :deps="[typing.core.activeTokens, alternativeSpelling]"
        shallow
        elements="[data-layout-id]"
        :layout-options="tileMorph"
        data-view="typed-sentence"
        class="flex flex-wrap gap-2 compact:gap-1.5 [&.is-leaving>*]:animate-none"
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
        <PracticeTypingCanvasWordTile
          v-for="{ key, wordKey, ...tile } in view.tiles"
          :key="key"
          v-bind="tile"
          :show-word-slots="showWordSlots"
          @picked="emit('picked', { key: wordKey, word: $event })"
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
      </AnimeLayoutGroup>
    </Transition>

    <span
      v-if="!isEmbedded"
      class="mt-4 block text-(--ink-secondary) peer-focus:invisible compact:peer-focus:hidden"
    >
      Tap the words to start typing.
    </span>
  </label>
</template>
