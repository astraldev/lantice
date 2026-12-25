<script setup lang="ts">
import { cva } from 'class-variance-authority'
import { computed } from 'vue'

import type { TargetWordToken } from '#shared/types/corpus'

/** Room for a word of up to `maxLength` letters, kept from the start so typing moves nothing. */
const WORD_SIZES = [
  { maxLength: 2, class: 'min-w-5' },
  { maxLength: 4, class: 'min-w-9' },
  { maxLength: 6, class: 'min-w-13' },
  { maxLength: 9, class: 'min-w-18' },
  { maxLength: Infinity, class: 'min-w-24' },
]

const slotVariants = cva('h-0.5 min-w-1.5 flex-1 translate-y-2.5 self-center rounded-full', {
  variants: {
    active: { true: 'bg-(--accent)', false: 'bg-(--border-strong)' },
  },
})
const tileVariants = cva(
  'word-box border text-xl font-medium compact:px-2.5 compact:text-lg',
  {
    variants: {
      state: {
        completed: 'animate-appear border-transparent bg-(--correct-soft) text-(--correct)',
        skipped: 'animate-appear border-transparent bg-(--accent-soft) text-(--accent)',
        given: 'border-transparent px-1 text-(--ink-secondary) compact:px-0.5',
        active:
          'border-(--border-strong) bg-(--surface-subtle) in-[.is-leaving]:border-transparent in-[.is-leaving]:bg-(--correct-soft) in-[.is-leaving]:text-(--correct)',
        pending: 'border-(--border-subtle)',
      },
      typo: { true: 'animate-typo-shake bg-(--accent-soft)', false: '' },
    },
  },
)

/** A `given` word is already filled in, because the sentence asks for one other word. */
export type WordTileState = 'completed' | 'skipped' | 'given' | 'active' | 'pending'

export interface WordTileProps {
  /** Word to show. */
  token: TargetWordToken
  /** How far typing the word has come. */
  state: WordTileState
  /** Correct letters typed so far. Only the active word has them. @default '' */
  typedText?: string
  /** Text that the keyboard is still composing, as with Japanese. @default '' */
  composingText?: string
  /** Wrong letter after the correct ones. @default '' */
  wrongLetter?: string
  /** Shakes the word after a wrong letter. @default false */
  hasTypo?: boolean
  /** Shows the caret. @default false */
  hasCaret?: boolean
  /** Shows a slot for the letters that are left. @default true */
  showWordSlots?: boolean
}

const emit = defineEmits<{
  picked: [word: string]
}>()

const props = withDefaults(defineProps<WordTileProps>(), {
  typedText: '',
  composingText: '',
  wrongLetter: '',
  hasTypo: false,
  hasCaret: false,
  showWordSlots: true,
})

const isActive = computed(() => props.state === 'active')
const isDone = computed(() => props.state === 'completed' || props.state === 'skipped')
const isRead = computed(() => isDone.value || props.state === 'given')

const tag = computed(() => (isDone.value ? 'button' : 'span'))
const tileClass = computed(() => tileVariants({ state: props.state, typo: props.hasTypo }))

const shownText = computed(() =>
  isRead.value ? props.token.text : props.typedText + props.composingText,
)
const trailingPunct = computed(() => (isRead.value ? props.token.trailingPunct : ''))

const lettersLeft = computed(() => props.token.text.length - props.typedText.length)
const showsSlot = computed(() => props.showWordSlots && !isRead.value && lettersLeft.value > 0)
const showsSpaceHint = computed(() => isActive.value && lettersLeft.value === 0)

// `invisible` keeps the space of the caret, so the word does not move.
const caretClass = computed(() =>
  props.hasCaret ? 'animate-caret in-[.is-leaving]:invisible' : 'invisible',
)

const wordClass = computed(
  () =>
    props.showWordSlots &&
    !isRead.value &&
    WORD_SIZES.find((size) => props.token.text.length <= size.maxLength)?.class,
)
const slotClass = computed(() => slotVariants({ active: isActive.value }))

function handlePick() {
  if (isDone.value) {
    emit('picked', props.token.text)
  }
}
</script>

<template>
  <component
    :is="tag"
    data-view="word"
    :data-state="state"
    :class="tileClass"
    :data-active="isActive || undefined"
    @click="handlePick"
  >
    <span v-if="token.leadingPunct" class="whitespace-pre">{{ token.leadingPunct }}</span>
    <span class="inline-flex items-center" :class="wordClass">
      <span v-if="shownText">{{ shownText }}</span>
      <span
        v-if="isActive && wrongLetter"
        data-view="wrong-letter"
        class="text-(--accent) line-through"
        >{{ wrongLetter }}</span
      >
      <span
        v-if="isActive"
        data-view="caret"
        :class="caretClass"
        class="mx-0.5 h-7 w-0.5 rounded-full bg-(--accent) compact:h-6"
        aria-hidden="true"
      />
      <span v-if="showsSlot" data-view="word-length" :class="slotClass" aria-hidden="true" />
    </span>
    <span v-if="trailingPunct" class="whitespace-pre">{{ trailingPunct }}</span>
    <span v-if="state === 'skipped'" class="sr-only">(skipped)</span>
    <UiKeyHint v-if="showsSpaceHint" name="Space" lang="en" class="ml-2" />
  </component>
</template>
