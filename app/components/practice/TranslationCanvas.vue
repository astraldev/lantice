<script setup lang="ts">
import { cva } from 'class-variance-authority'
import { computed, shallowRef, useId, useTemplateRef, watch } from 'vue'
import type { TargetWordToken } from '~~/shared/types/corpus'
import { formatWordKey } from '~~/shared/utils/wordKey'

type SlotSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
type TokenState = 'completed' | 'skipped' | 'active' | 'pending'

const slotVariants = cva(
  'inline-block h-[1.2em] border-b-2 align-baseline transition-colors',
  {
    variants: {
      active: {
        true: 'border-(--accent-primary)',
        false: 'border-(--border-subtle)',
      },
      size: {
        xs: 'w-7',
        sm: 'w-11',
        md: 'w-16',
        lg: 'w-22',
        xl: 'w-28',
      },
    },
  },
)

const tokenVariants = cva(
  'inline-flex items-baseline gap-0.5 rounded px-0.5 py-0.5 text-2xl leading-[1.6] sm:text-3xl',
  {
    variants: {
      state: {
        completed: 'text-(--state-correct)',
        skipped: 'text-(--state-skipped) underline decoration-dashed underline-offset-4',
        active: 'text-(--ink-primary)',
        pending: '',
      },
      typo: {
        true: 'animate-typo-shake text-(--state-error)',
        false: '',
      },
    },
  },
)

interface RenderedToken {
  index: number
  leadingPunct: string
  trailingPunct: string
  displayText: string
  remainingSlotClass: string
  tokenClass: string
  showSkippedIcon: boolean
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
  /** Target language label for screen readers. */
  languageLabel: string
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
})

const inputId = useId()
const inputRef = useTemplateRef<HTMLInputElement>('typingInput')
const isComposing = shallowRef(false)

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

    let displayText = ''
    if (isCompleted || isSkipped) {
      displayText = token.text
    } else if (isActive) {
      displayText = props.currentInput
    }

    const remainingChars = Math.max(token.text.length - props.currentInput.length, 0)
    const slotLength = isActive ? remainingChars : token.text.length

    return {
      index: token.index,
      leadingPunct: token.leadingPunct ?? '',
      trailingPunct: isCompleted || isSkipped ? (token.trailingPunct ?? '') : '',
      displayText,
      remainingSlotClass: slotVariants({ active: isActive, size: slotSizeFor(slotLength) }),
      tokenClass: tokenVariants({ state, typo: isActive && props.hasTypoFlash }),
      showSkippedIcon: isSkipped,
      showSlot:
        (isPending && props.showWordSlots) ||
        (isActive && props.showWordSlots && remainingChars > 0),
      showCompletedHint: isActive && props.isCurrentWordComplete,
    }
  }),
)

const inputAriaLabel = computed(() => `Type your ${props.languageLabel} translation`)

function focusInput() {
  if (props.isPaused) return
  inputRef.value?.focus()
}

function onCompositionStart() {
  isComposing.value = true
}

function onCompositionEnd(event: CompositionEvent) {
  isComposing.value = false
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
  <label
    :for="inputId"
    class="relative block min-h-32 cursor-text py-2 focus-within:outline-none sm:min-h-40"
  >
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
      class="sr-only"
      @compositionstart="onCompositionStart"
      @compositionend="onCompositionEnd"
      @input="onInput"
      @keydown="onKeydown"
    />

    <div class="flex flex-wrap items-baseline gap-x-2.5 gap-y-3">
      <span v-for="token in renderedTokens" :key="token.index" :class="token.tokenClass">
        <span v-if="token.leadingPunct" class="text-(--ink-secondary)">
          {{ token.leadingPunct }}
        </span>
        <span v-if="token.displayText">{{ token.displayText }}</span>
        <span v-if="token.showSlot" :class="token.remainingSlotClass" aria-hidden="true" />
        <span v-if="token.trailingPunct">{{ token.trailingPunct }}</span>
        <Icon
          v-if="token.showSkippedIcon"
          name="lucide:skip-forward"
          class="size-4 shrink-0 self-center"
          aria-label="skipped word"
        />
        <span v-if="token.showCompletedHint" class="ml-1 text-base text-(--ink-secondary)">
          space
        </span>
      </span>
    </div>
  </label>
</template>
