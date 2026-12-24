<script setup lang="ts">
import { useFocus, useResizeObserver } from '@vueuse/core'
import { computed, nextTick, shallowRef, useId, useTemplateRef, watch } from 'vue'
import type { TextDirection } from '~~/shared/types/corpus'
import type { RouteWord } from '~~/shared/utils/answer-route'
import { formatWordKey } from '~~/shared/utils/word-key'

import type { WordTileState } from '~/components/practice/WordTile.vue'
import { useDictionary } from '~/composables/useDictionary'
import type { TranslationSession } from '~/composables/useTranslationSession'
import { useTypingInput } from '~/composables/useTypingInput'
import { useEffectsStore } from '~/stores/profile/effects'
import { readWordWindow } from '~/utils/practice/word-window'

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

/** Sentence, its words, and the spelling being typed when it differs from the story's. */
type MorphSource = [number, readonly RouteWord[], string | undefined]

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
const effects = useEffectsStore()
const { typing: typingConfig } = useAppConfig()
// A new word box appears in place. Only the boxes that stay slide and resize.
const tileLayout = useAnimeLayout(tilesRef, {
  children: '[data-layout-id]',
  duration: typingConfig.tileMorph.durationMs,
  ease: typingConfig.tileMorph.ease,
  enterFrom: { opacity: 1 },
  swapAt: { opacity: 1 },
})
const typing = useTypingInput({
  input: inputRef,
  readText: () => props.session.currentInput,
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
const earlierSentence = shallowRef<number>()

const tiles = computed(() => {
  const { session } = props
  const skippedKeys = new Set(session.skippedKeys)

  return session.activeTokens.map((token, position) => {
    const key = formatWordKey(session.sentenceIndex, token.key)
    const state = readState(position, skippedKeys.has(key))
    // The slots follow the spelling being typed, such as British `colour` for `color`.
    const shown = state === 'active' ? { ...token, text: session.activeSpelling } : token
    const typed = {
      typedText: session.currentInput,
      composingText: composingText.value,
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
const shownRange = computed(() => {
  const { session } = props
  const length = tiles.value.length
  if (session.isCompleted) {
    return { start: 0, end: length }
  }
  const showsEarlier = earlierSentence.value === session.sentenceIndex
  return readWordWindow({
    active: session.wordIndex,
    length,
    showsEarlier,
    window: typingConfig.wordWindow,
  })
})
const shownTiles = computed(() =>
  tiles.value.slice(shownRange.value.start, shownRange.value.end),
)
const wordsLeft = computed(() => tiles.value.length - shownRange.value.end)
/** The spelling being typed when it differs from the story's word, which resizes its box. */
const alternativeSpelling = computed(() => {
  const { session } = props
  const word = session.activeTokens[session.wordIndex]
  return word?.text === session.activeSpelling ? undefined : session.activeSpelling
})
const inputLabel = computed(() => `Type your ${props.languageLabel} translation`)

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

/** Slides the boxes when an alternative changes them, but not when a new sentence starts. */
async function morphTiles(next: MorphSource, previous: MorphSource) {
  if (effects.isReduced || next[0] !== previous[0]) {
    return
  }
  tileLayout.record()
  await nextTick()
  // The boxes are measured in their final place only once they stop moving.
  tileLayout.animate().then(revealActiveTile)
}

async function revealActiveTile() {
  await nextTick()
  const activeTile = tilesRef.value?.querySelector<HTMLElement>('[data-active]')
  const frame = tilesRef.value?.parentElement
  if (!activeTile || !frame) {
    return
  }
  if (getComputedStyle(frame).overflowY === 'visible') {
    activeTile.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    return
  }
  // With little height only the words' frame scrolls, and only as far as the word needs. A
  // scroll to where it already is stops an earlier scroll that would carry the word away.
  const top = activeTile.offsetTop
  const bottom = top + activeTile.offsetHeight
  const lowest = Math.max(frame.scrollTop, bottom - frame.clientHeight)
  frame.scrollTo({ top: Math.min(top, lowest), behavior: 'smooth' })
}

watch(() => props.isPaused, focusInput, { flush: 'post' })

watch(
  [() => props.session.sentenceIndex, () => props.session.activeTokens, alternativeSpelling],
  morphTiles,
  { flush: 'pre' },
)
watch(() => [props.session.sentenceIndex, props.session.wordIndex], revealActiveTile)
// A keyboard that opens shrinks the words' frame and can cover the word.
useResizeObserver(() => tilesRef.value?.parentElement, revealActiveTile)

defineExpose({ focusInput })
</script>

<template>
  <label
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
      class="flex flex-wrap gap-2 compact:gap-1.5"
      :lang="languageCode"
      :dir="dir"
    >
      <button
        v-if="shownRange.start > 0"
        data-action="show-earlier"
        type="button"
        class="inline-flex min-h-12 items-center rounded-2xl bg-(--surface-subtle) px-3 text-sm text-(--ink-secondary) transition hover:text-(--ink-primary) compact:min-h-10"
        @mousedown.prevent
        @click="showEarlier"
      >
        See previous
      </button>
      <PracticeWordTile
        v-for="{ key, ...tile } in shownTiles"
        :key="key"
        v-bind="tile"
        :show-word-slots="showWordSlots"
        @picked="lookUp"
      />
      <span
        v-if="wordsLeft > 0"
        data-view="words-left"
        dir="ltr"
        :data-amount="wordsLeft"
        class="inline-flex min-h-12 items-center rounded-2xl border border-dashed border-(--border-subtle) px-3 text-sm text-(--ink-secondary) compact:min-h-10"
      >
        +{{ wordsLeft }}<span class="sr-only"> more words</span>
      </span>
    </div>

    <span v-if="hasHint" class="mt-4 block text-(--ink-secondary) peer-focus:invisible">
      Tap the words to start typing.
    </span>
  </label>
</template>
