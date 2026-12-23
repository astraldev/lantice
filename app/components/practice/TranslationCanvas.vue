<script setup lang="ts">
import { cva } from 'class-variance-authority'
import { computed, nextTick, ref, shallowRef, useId, useTemplateRef, watch } from 'vue'
import type { TargetWordToken, TextDirection } from '~~/shared/types/corpus'
import { formatWordKey } from '~~/shared/utils/wordKey'

import { useDictionary } from '~/composables/useDictionary'

type SlotSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
type TokenState = 'completed' | 'skipped' | 'active' | 'pending'

const slotVariants = cva('inline-block h-0.5 translate-y-2.5 self-center rounded-full', {
  variants: {
    active: {
      true: 'bg-(--accent-primary)',
      false: 'bg-(--border-strong)',
    },
    size: {
      xs: 'w-5',
      sm: 'w-9',
      md: 'w-13',
      lg: 'w-18',
      xl: 'w-24',
    },
  },
})

const tokenVariants = cva(
  'inline-flex min-h-12 items-center rounded-xl border-2 px-3 text-xl font-medium',
  {
    variants: {
      state: {
        completed:
          'animate-appear cursor-pointer border-transparent bg-(--state-correct-soft) text-(--state-correct)',
        skipped:
          'animate-appear cursor-pointer border-transparent bg-(--accent-primary-soft) text-(--accent-primary)',
        active: 'border-(--accent-primary) bg-(--surface-elevated)',
        pending: 'border-(--border-subtle)',
      },
      typo: {
        true: 'animate-typo-shake bg-(--accent-primary-soft)',
        false: '',
      },
    },
  },
)

interface RenderedToken {
  key: string
  leadingPunct: string
  trailingPunct: string
  displayText: string
  remainingSlotClass: string
  tokenClass: string
  tag: 'button' | 'span'
  word: string
  isActive: boolean
  isSkipped: boolean
  showSlot: boolean
  showCompletedHint: boolean
}

export interface TranslationCanvasProps {
  /** Zero-based index of the active sentence. */
  sentenceIndex: number
  /** Zero-based index of the active word inside the sentence. */
  wordIndex: number
  /** Pre-tokenized words of the active target-language sentence. */
  tokens: TargetWordToken[]
  /** Completed token keys in `${sentenceIndex}:${wordIndex}` format. */
  completedKeys: string[]
  /** Skipped token keys in `${sentenceIndex}:${wordIndex}` format. */
  skippedKeys: string[]
  /** Characters matched so far in the active word. */
  currentInput: string
  /** True when the active word is fully typed and awaiting space. */
  isCurrentWordComplete: boolean
  /** True briefly after an incorrect keystroke. */
  hasTypoFlash: boolean
  /** Show subtle proportional word slots for upcoming words. @default true */
  showWordSlots?: boolean
  /** True while the pause dialog is open. @default false */
  isPaused?: boolean
  /** Use Tab to skip words instead of moving focus. Shift+Tab always moves focus. @default true */
  capturesTab?: boolean
  /** Tell people how to start while the field is not focused. @default true */
  hasHint?: boolean
  /** Target language label for screen readers. */
  languageLabel: string
  /** ISO 639-1 code used for pronunciation and font selection. */
  languageCode: string
  /** Reading direction for target-language tokens. @default 'ltr' */
  dir?: TextDirection
}

const emit = defineEmits<{
  typed: [char: string]
  backspaced: []
  skipped: []
  peeked: []
  paused: []
}>()

const props = withDefaults(defineProps<TranslationCanvasProps>(), {
  showWordSlots: true,
  isPaused: false,
  capturesTab: true,
  hasHint: true,
  dir: 'ltr',
})

const dictionary = useDictionary()
const inputId = useId()
const inputRef = useTemplateRef<HTMLInputElement>('typingInput')
const isComposing = shallowRef(false)
const composingText = ref('')
const tilesRef = useTemplateRef<HTMLDivElement>('tiles')

const completedSet = computed(() => new Set(props.completedKeys))
const skippedSet = computed(() => new Set(props.skippedKeys))

const renderedTokens = computed<RenderedToken[]>(() =>
  props.tokens.map((token) => {
    const key = formatWordKey(props.sentenceIndex, token.index)
    let state: TokenState = 'pending'
    if (completedSet.value.has(key)) {
      state = 'completed'
    } else if (skippedSet.value.has(key)) {
      state = 'skipped'
    } else if (token.index === props.wordIndex) {
      state = 'active'
    }

    const isCompleted = state === 'completed'
    const isSkipped = state === 'skipped'
    const isActive = state === 'active'
    const isPending = state === 'pending'

    const canLookUp = isCompleted || isSkipped

    let displayText = ''
    if (isCompleted || isSkipped) {
      displayText = token.text
    } else if (isActive) {
      displayText = props.currentInput + composingText.value
    }

    const remainingChars = Math.max(token.text.length - props.currentInput.length, 0)
    const slotLength = isActive ? remainingChars : token.text.length

    return {
      key: `${key}:${state}`,
      leadingPunct: token.leadingPunct ?? '',
      trailingPunct: isCompleted || isSkipped ? (token.trailingPunct ?? '') : '',
      displayText,
      remainingSlotClass: slotVariants({ active: isActive, size: slotSizeFor(slotLength) }),
      tokenClass: tokenVariants({ state, typo: isActive && props.hasTypoFlash }),
      isActive,
      isSkipped,
      word: token.text,
      tag: canLookUp ? 'button' : 'span',
      showSlot:
        (isPending && props.showWordSlots) ||
        (isActive && props.showWordSlots && remainingChars > 0),
      showCompletedHint: isActive && props.isCurrentWordComplete,
    }
  }),
)

const inputAriaLabel = computed(() => `Type your ${props.languageLabel} translation`)

function lookUp(token: RenderedToken) {
  if (token.tag === 'button') {
    dictionary.open({ word: token.word, language: props.languageCode })
  }
}

function focusInput() {
  if (props.isPaused) return
  inputRef.value?.focus({ preventScroll: true })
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
  if (!event.data) return
  for (const char of event.data) {
    emit('typed', char)
  }
  if (inputRef.value) inputRef.value.value = ''
}

function onInput(event: Event) {
  if (isComposing.value) return
  const target = event.target
  if (!(target instanceof HTMLInputElement) || !target.value) return
  for (const char of target.value) {
    emit('typed', char)
  }
  target.value = ''
}

function onKeydown(event: KeyboardEvent) {
  // Safari emits keyCode 229 during IME composition before compositionend commits.
  if (isComposing.value || event.isComposing || event.keyCode === 229) return

  if (event.key === 'Escape') {
    event.preventDefault()
    emit('paused')
    return
  }
  if (event.key === 'Tab') {
    if (!props.capturesTab || event.shiftKey) return
    event.preventDefault()
    emit('skipped')
    return
  }
  if (event.key === 'Alt') {
    event.preventDefault()
    emit('peeked')
    return
  }
  if (event.key === 'Backspace') {
    event.preventDefault()
    emit('backspaced')
    return
  }
  if (event.key === 'Enter' && props.isCurrentWordComplete) {
    event.preventDefault()
    emit('typed', ' ')
  }
}

watch(
  () => props.isPaused,
  (paused) => {
    if (!paused) focusInput()
  },
)

watch(
  () => [props.sentenceIndex, props.wordIndex],
  async () => {
    await nextTick()
    tilesRef.value
      ?.querySelector('[data-active]')
      ?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  },
)

defineExpose({ focusInput })

function slotSizeFor(length: number): SlotSize {
  if (length <= 2) return 'xs'
  if (length <= 4) return 'sm'
  if (length <= 6) return 'md'
  if (length <= 9) return 'lg'
  return 'xl'
}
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
      :aria-label="inputAriaLabel"
      class="peer absolute bottom-0 left-0 size-px opacity-0"
      @compositionstart="onCompositionStart"
      @compositionupdate="onCompositionUpdate"
      @compositionend="onCompositionEnd"
      @input="onInput"
      @keydown="onKeydown"
    />

    <div ref="tiles" class="flex flex-wrap gap-2" :lang="languageCode" :dir="dir">
      <component
        :is="token.tag"
        v-for="token in renderedTokens"
        :key="token.key"
        :class="token.tokenClass"
        :data-active="token.isActive || undefined"
        @click="lookUp(token)"
      >
        <span v-if="token.leadingPunct" class="whitespace-pre">{{ token.leadingPunct }}</span>
        <span v-if="token.displayText">{{ token.displayText }}</span>
        <span
          v-if="token.isActive"
          class="mx-0.5 h-7 w-0.5 animate-caret rounded-full bg-(--accent-primary)"
          aria-hidden="true"
        />
        <span v-if="token.showSlot" :class="token.remainingSlotClass" aria-hidden="true" />
        <span v-if="token.trailingPunct" class="whitespace-pre">{{
          token.trailingPunct
        }}</span>
        <span v-if="token.isSkipped" class="sr-only">(skipped)</span>
        <UiKeyHint v-if="token.showCompletedHint" lang="en" class="ml-2">Space</UiKeyHint>
      </component>
    </div>

    <span v-if="hasHint" class="mt-4 block text-(--ink-secondary) peer-focus:invisible">
      Tap the words to start typing.
    </span>
  </label>
</template>
