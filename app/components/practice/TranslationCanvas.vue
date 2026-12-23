<script setup lang="ts">
import { cva } from 'class-variance-authority'
import { computed, nextTick, ref, shallowRef, useId, useTemplateRef, watch } from 'vue'
import type { TargetWordToken, TextDirection } from '~~/shared/types/corpus'
import { formatWordKey } from '~~/shared/utils/word-key'

import { useDictionary } from '~/composables/useDictionary'
import type { TranslationSession } from '~/composables/useTranslationSession'

type TokenState = 'completed' | 'skipped' | 'active' | 'pending'

/** Slot widths by the most letters they stand for. */
const SLOT_SIZES = [
  { maxLength: 2, class: 'w-5' },
  { maxLength: 4, class: 'w-9' },
  { maxLength: 6, class: 'w-13' },
  { maxLength: 9, class: 'w-18' },
  { maxLength: Infinity, class: 'w-24' },
]
const SAFARI_COMPOSITION_KEY_CODE = 229

const slotVariants = cva('inline-block h-0.5 translate-y-2.5 self-center rounded-full', {
  variants: {
    active: { true: 'bg-(--accent)', false: 'bg-(--border-strong)' },
  },
})
const tokenVariants = cva(
  'inline-flex min-h-12 items-center rounded-2xl border px-3 text-xl font-medium',
  {
    variants: {
      state: {
        completed: 'animate-appear border-transparent bg-(--correct-soft) text-(--correct)',
        skipped: 'animate-appear border-transparent bg-(--accent-soft) text-(--accent)',
        active: 'border-(--border-strong) bg-(--surface-subtle)',
        pending: 'border-(--border-subtle)',
      },
      typo: { true: 'animate-typo-shake bg-(--accent-soft)', false: '' },
    },
  },
)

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
const inputRef = useTemplateRef<HTMLInputElement>('typingInput')
const tilesRef = useTemplateRef<HTMLDivElement>('tiles')
const isComposing = shallowRef(false)
const isAltAlone = shallowRef(false)
const composingText = ref('')

const renderedTokens = computed(() => {
  const session = props.session
  const skippedKeys = new Set(session.skippedKeys)

  return (session.activeSentence?.tokens ?? []).map((token) => {
    const key = formatWordKey(session.sentenceIndex, token.index)
    const state = readState(token, skippedKeys.has(key))
    const isActive = state === 'active'
    const isDone = state === 'completed' || state === 'skipped'
    const activeText = isActive ? session.currentInput + composingText.value : ''
    const remainingLength = token.text.length - (isActive ? session.currentInput.length : 0)

    return {
      key: `${key}:${state}`,
      word: token.text,
      leadingPunct: token.leadingPunct,
      trailingPunct: isDone ? token.trailingPunct : '',
      displayText: isDone ? token.text : activeText,
      isActive,
      isSkipped: state === 'skipped',
      tag: isDone ? 'button' : 'span',
      tokenClass: tokenVariants({ state, typo: isActive && session.hasTypoFlash }),
      slotClass: [
        slotVariants({ active: isActive }),
        SLOT_SIZES.find((size) => remainingLength <= size.maxLength)?.class,
      ],
      showsSlot: props.showWordSlots && !isDone && remainingLength > 0,
      showsSpaceHint: isActive && session.isWordComplete,
    }
  })
})
const inputLabel = computed(() => `Type your ${props.languageLabel} translation`)

function readState(token: TargetWordToken, isSkipped: boolean): TokenState {
  if (isSkipped) {
    return 'skipped'
  }
  if (props.session.isCompleted || token.index < props.session.wordIndex) {
    return 'completed'
  }
  return token.index === props.session.wordIndex ? 'active' : 'pending'
}

function lookUp(word: string, tag: string) {
  if (tag === 'button') {
    dictionary.open({ word, language: props.languageCode })
  }
}

function focusInput() {
  if (!props.isPaused) {
    inputRef.value?.focus({ preventScroll: true })
  }
}

function typeText(text: string) {
  for (const char of text) {
    emit('typed', char)
  }
  if (inputRef.value) {
    inputRef.value.value = ''
  }
}

function onCompositionStart() {
  isComposing.value = true
}

function onCompositionUpdate(event: CompositionEvent) {
  composingText.value = event.data
}

function onCompositionEnd(event: CompositionEvent) {
  isComposing.value = false
  composingText.value = ''
  typeText(event.data)
}

function onInput() {
  if (!isComposing.value) {
    typeText(inputRef.value?.value ?? '')
  }
}

function onKeydown(event: KeyboardEvent) {
  // Option with a letter types an accent on a Mac, so only a lone press shows a letter.
  isAltAlone.value = event.key === 'Alt'
  if (isAltAlone.value) {
    event.preventDefault()
    return
  }

  // Safari sends this key code while text is composed, before compositionend.
  const isComposed = event.isComposing || event.keyCode === SAFARI_COMPOSITION_KEY_CODE
  if (isComposed || (event.key === 'Tab' && (!props.capturesTab || event.shiftKey))) {
    return
  }

  const actions: Record<string, () => void> = {
    Escape: () => emit('paused'),
    Tab: () => emit('skipped'),
    Backspace: props.session.backspace,
    Enter: () => emit('typed', ' '),
  }
  const action = actions[event.key]
  if (action) {
    event.preventDefault()
    action()
  }
}

function onKeyup(event: KeyboardEvent) {
  if (event.key === 'Alt' && isAltAlone.value) {
    isAltAlone.value = false
    emit('peeked')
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
      :id="inputId"
      ref="typingInput"
      type="text"
      :disabled="isPaused"
      autocomplete="off"
      autocorrect="off"
      autocapitalize="off"
      spellcheck="false"
      :aria-label="inputLabel"
      class="peer absolute bottom-0 left-0 size-px opacity-0"
      @compositionstart="onCompositionStart"
      @compositionupdate="onCompositionUpdate"
      @compositionend="onCompositionEnd"
      @input="onInput"
      @keydown="onKeydown"
      @keyup="onKeyup"
    />

    <div ref="tiles" class="flex flex-wrap gap-2" :lang="languageCode" :dir="dir">
      <component
        :is="token.tag"
        v-for="token in renderedTokens"
        :key="token.key"
        :class="token.tokenClass"
        :data-active="token.isActive || undefined"
        @click="lookUp(token.word, token.tag)"
      >
        <span v-if="token.leadingPunct" class="whitespace-pre">{{ token.leadingPunct }}</span>
        <span v-if="token.displayText">{{ token.displayText }}</span>
        <span
          v-if="token.isActive"
          class="mx-0.5 h-7 w-0.5 animate-caret rounded-full bg-(--accent)"
          aria-hidden="true"
        />
        <span v-if="token.showsSlot" :class="token.slotClass" aria-hidden="true" />
        <span v-if="token.trailingPunct" class="whitespace-pre">{{
          token.trailingPunct
        }}</span>
        <span v-if="token.isSkipped" class="sr-only">(skipped)</span>
        <UiKeyHint v-if="token.showsSpaceHint" name="Space" lang="en" class="ml-2" />
      </component>
    </div>

    <span v-if="hasHint" class="mt-4 block text-(--ink-secondary) peer-focus:invisible">
      Tap the words to start typing.
    </span>
  </label>
</template>
