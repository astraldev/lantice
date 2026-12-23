import { useTimeoutFn } from '@vueuse/core'
import { computed, ref, shallowRef, toValue } from 'vue'
import type { MaybeRefOrGetter } from 'vue'
import type { Story } from '~~/shared/types/corpus'
import { doesCharMatch } from '~~/shared/utils/diacritics'
import { formatWordKey } from '~~/shared/utils/wordKey'

export interface SkippedWordRecord {
  /** Zero-based index of the sentence containing the skipped word. */
  sentenceIndex: number
  /** Zero-based index of the skipped word within the sentence. */
  wordIndex: number
  /** Canonical target-language word. */
  word: string
  /** Short English gloss for review. */
  gloss: string
  /** Source English sentence for context. */
  sourceSentence: string
}

export interface TranslationSessionOptions {
  /** Story being practiced. */
  story: Story
  /** Require exact diacritics when true. @default false */
  strictAccents?: MaybeRefOrGetter<boolean>
}

const TYPO_FLASH_DURATION_MS = 200

/** Minimal cursor and match state for translating a story word by word. */
export function useTranslationSession(options: TranslationSessionOptions) {
  const sentenceIndex = ref(0)
  const wordIndex = ref(0)
  const currentInput = ref('')
  const completedKeys = ref<string[]>([])
  const skippedRecords = ref<SkippedWordRecord[]>([])
  const correctChars = ref(0)
  const totalTypedChars = ref(0)
  const isCompleted = shallowRef(false)

  const typoFlash = useTimeoutFn(() => {}, TYPO_FLASH_DURATION_MS, { immediate: false })

  const activeSentence = computed(() => options.story.sentences[sentenceIndex.value])
  const activeToken = computed(() => activeSentence.value?.tokens[wordIndex.value])
  const isWordComplete = computed(() => {
    const token = activeToken.value
    return Boolean(token && currentInput.value.length === token.text.length)
  })

  function advance() {
    const sentence = activeSentence.value
    if (!sentence) return
    currentInput.value = ''

    if (wordIndex.value + 1 < sentence.tokens.length) {
      wordIndex.value += 1
      return
    }
    if (sentenceIndex.value + 1 < options.story.sentences.length) {
      sentenceIndex.value += 1
      wordIndex.value = 0
      return
    }
    isCompleted.value = true
  }

  function commitWord() {
    const sentence = activeSentence.value
    const token = activeToken.value
    if (!sentence || !token) return
    completedKeys.value = [...completedKeys.value, formatWordKey(sentence.index, token.index)]
    advance()
  }

  function typeChar(char: string) {
    if (isCompleted.value) return
    const token = activeToken.value
    if (!token) return

    if (char === ' ') {
      if (isWordComplete.value) commitWord()
      return
    }

    const expected = token.text[currentInput.value.length]
    if (!expected) return

    totalTypedChars.value += 1
    const matched = doesCharMatch({
      typed: char,
      expected,
      strictAccents: toValue(options.strictAccents) ?? false,
      ignoreCase: true,
    })

    if (!matched) {
      typoFlash.start()
      return
    }

    correctChars.value += 1
    currentInput.value += expected

    const isFinalWord =
      sentenceIndex.value === options.story.sentences.length - 1 &&
      wordIndex.value === (activeSentence.value?.tokens.length ?? 0) - 1

    if (isFinalWord && currentInput.value.length === token.text.length) {
      commitWord()
    }
  }

  function backspace() {
    if (isCompleted.value || currentInput.value.length === 0) return
    currentInput.value = currentInput.value.slice(0, -1)
  }

  function peek() {
    if (isCompleted.value) return
    const nextChar = activeToken.value?.text[currentInput.value.length]
    if (!nextChar) return
    currentInput.value += nextChar
  }

  function skip() {
    if (isCompleted.value) return
    const sentence = activeSentence.value
    const token = activeToken.value
    if (!sentence || !token) return

    skippedRecords.value = [
      ...skippedRecords.value,
      {
        sentenceIndex: sentence.index,
        wordIndex: token.index,
        word: token.text,
        gloss: token.gloss ?? '',
        sourceSentence: sentence.sourceText,
      },
    ]
    advance()
  }

  function reset() {
    sentenceIndex.value = 0
    wordIndex.value = 0
    currentInput.value = ''
    completedKeys.value = []
    skippedRecords.value = []
    correctChars.value = 0
    totalTypedChars.value = 0
    isCompleted.value = false
    typoFlash.stop()
  }

  return {
    sentenceIndex,
    wordIndex,
    currentInput,
    completedKeys,
    skippedRecords,
    correctChars,
    totalTypedChars,
    activeSentence,
    isWordComplete,
    isCompleted,
    hasTypoFlash: typoFlash.isPending,
    typeChar,
    backspace,
    peek,
    skip,
    reset,
  }
}
