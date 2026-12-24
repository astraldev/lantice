<script setup lang="ts">
import { cva } from 'class-variance-authority'
import { computed } from 'vue'
import type { TargetWordToken } from '~~/shared/types/corpus'

/** Slot widths by the most letters they stand for. */
const SLOT_SIZES = [
  { maxLength: 2, class: 'w-5' },
  { maxLength: 4, class: 'w-9' },
  { maxLength: 6, class: 'w-13' },
  { maxLength: 9, class: 'w-18' },
  { maxLength: Infinity, class: 'w-24' },
]

const slotVariants = cva('inline-block h-0.5 translate-y-2.5 self-center rounded-full', {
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
        active: 'border-(--border-strong) bg-(--surface-subtle)',
        pending: 'border-(--border-subtle)',
      },
      typo: { true: 'animate-typo-shake bg-(--accent-soft)', false: '' },
    },
  },
)

export type WordTileState = 'completed' | 'skipped' | 'active' | 'pending'

export interface WordTileProps {
  /** Word to show. */
  token: TargetWordToken
  /** Where the word is in the story. */
  state: WordTileState
  /** Letters accepted so far. Only the active word has any. @default '' */
  typedText?: string
  /** Text still being composed. @default '' */
  composingText?: string
  /** Wrong letter after the accepted ones. @default '' */
  wrongLetter?: string
  /** Shake after a wrong letter. @default false */
  hasTypo?: boolean
  /** Show the caret, because the field takes keys. @default false */
  hasCaret?: boolean
  /** Show how many letters are left. @default true */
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

const tag = computed(() => (isDone.value ? 'button' : 'span'))
const tileClass = computed(() => tileVariants({ state: props.state, typo: props.hasTypo }))

const shownText = computed(() =>
  isDone.value ? props.token.text : props.typedText + props.composingText,
)
const trailingPunct = computed(() => (isDone.value ? props.token.trailingPunct : ''))

const lettersLeft = computed(() => props.token.text.length - props.typedText.length)
const showsSlot = computed(() => props.showWordSlots && !isDone.value && lettersLeft.value > 0)
const showsSpaceHint = computed(() => isActive.value && lettersLeft.value === 0)

// Keeps its space while hidden, so the word does not move.
const caretClass = computed(() => (props.hasCaret ? 'animate-caret' : 'invisible'))

const slotClass = computed(() => [
  slotVariants({ active: isActive.value }),
  SLOT_SIZES.find((size) => lettersLeft.value <= size.maxLength)?.class,
])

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
    <span v-if="trailingPunct" class="whitespace-pre">{{ trailingPunct }}</span>
    <span v-if="state === 'skipped'" class="sr-only">(skipped)</span>
    <UiKeyHint v-if="showsSpaceHint" name="Space" is-on-touch lang="en" class="ml-2" />
  </component>
</template>
