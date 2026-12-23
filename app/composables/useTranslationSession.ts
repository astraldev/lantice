import { useTimeoutFn } from '@vueuse/core'
import { computed, reactive, ref, shallowRef, toValue } from 'vue'
import type { MaybeRefOrGetter } from 'vue'
import type { AlignedSentence } from '~~/shared/types/corpus'
import { doesCharMatch } from '~~/shared/utils/diacritics'
import { formatWordKey } from '~~/shared/utils/word-key'

import type { PracticeSessionRecord } from '~/utils/storage/snapshot'

/** Word that was skipped, with the sentence it came from. */
export interface SkippedWordRecord {
  /** Position as `${sentenceIndex}:${wordIndex}`. */
  key: string
  /** Word in the target language. */
  word: string
  /** Short English meaning. */
  gloss: string
  /** English sentence. */
  sourceSentence: string
}

export interface TranslationSessionOptions {
  /** Sentences to translate, in order. */
  sentences: MaybeRefOrGetter<AlignedSentence[]>
  /** Accents must be typed exactly. @default false */
  strictAccents?: MaybeRefOrGetter<boolean>
}

export type SavedSession = Pick<
  PracticeSessionRecord,
  'sentenceIndex' | 'wordIndex' | 'skippedKeys' | 'correctChars' | 'totalTypedChars'
>

export type TranslationSession = ReturnType<typeof useTranslationSession>

const TYPO_FLASH_DURATION_MS = 200

/** Translate sentences word by word: where the cursor is, and what typing does. */
export function useTranslationSession(options: TranslationSessionOptions) {
  const sentenceIndex = ref(0)
  const wordIndex = ref(0)
  const currentInput = ref('')
  const skippedKeys = ref<string[]>([])
  const correctChars = ref(0)
  const totalTypedChars = ref(0)
  const isCompleted = shallowRef(false)
  const typoFlash = useTimeoutFn(() => {}, TYPO_FLASH_DURATION_MS, { immediate: false })

  const sentences = computed(() => toValue(options.sentences))
  const activeSentence = computed(() => sentences.value[sentenceIndex.value])
  const activeToken = computed(() =>
    isCompleted.value ? undefined : activeSentence.value?.tokens[wordIndex.value],
  )
  const isWordComplete = computed(
    () => currentInput.value.length === activeToken.value?.text.length,
  )
  const isLastWord = computed(
    () =>
      sentenceIndex.value === sentences.value.length - 1 &&
      wordIndex.value === (activeSentence.value?.tokens.length ?? 0) - 1,
  )
  const skippedWords = computed<SkippedWordRecord[]>(() => {
    const keys = new Set(skippedKeys.value)
    return sentences.value.flatMap((sentence) =>
      sentence.tokens
        .map((token) => ({
          key: formatWordKey(sentence.index, token.index),
          word: token.text,
          gloss: token.gloss ?? '',
          sourceSentence: sentence.sourceText,
        }))
        .filter((item) => keys.has(item.key)),
    )
  })

  function advance() {
    currentInput.value = ''
    if (isLastWord.value) {
      isCompleted.value = true
    } else if (wordIndex.value + 1 < (activeSentence.value?.tokens.length ?? 0)) {
      wordIndex.value += 1
    } else {
      sentenceIndex.value += 1
      wordIndex.value = 0
    }
  }

  function typeChar(char: string) {
    const token = activeToken.value
    if (!token) {
      return
    }
    if (char === ' ') {
      if (isWordComplete.value) {
        advance()
      }
      return
    }
    const expected = token.text[currentInput.value.length]
    if (!expected) {
      return
    }

    totalTypedChars.value += 1
    const strictAccents = toValue(options.strictAccents) ?? false
    if (!doesCharMatch({ typed: char, expected, strictAccents })) {
      typoFlash.start()
      return
    }
    correctChars.value += 1
    currentInput.value += expected
    if (isWordComplete.value && isLastWord.value) {
      advance()
    }
  }

  function backspace() {
    currentInput.value = currentInput.value.slice(0, -1)
  }

  /** Fill in the next letter. */
  function peek() {
    currentInput.value += activeToken.value?.text[currentInput.value.length] ?? ''
  }

  /** Give up on the word. The letters left count as missed, which lowers accuracy. */
  function skip() {
    const token = activeToken.value
    if (!token) {
      return
    }
    totalTypedChars.value += token.text.length - currentInput.value.length
    skippedKeys.value = [...skippedKeys.value, formatWordKey(sentenceIndex.value, token.index)]
    advance()
  }

  /** Go to a saved position, or to the start when there is none that fits the story. */
  function restore(saved?: SavedSession): boolean {
    const fits = Boolean(
      saved && sentences.value[saved.sentenceIndex]?.tokens[saved.wordIndex],
    )
    const source = fits ? saved : undefined
    sentenceIndex.value = source?.sentenceIndex ?? 0
    wordIndex.value = source?.wordIndex ?? 0
    skippedKeys.value = source?.skippedKeys ?? []
    correctChars.value = source?.correctChars ?? 0
    totalTypedChars.value = source?.totalTypedChars ?? 0
    currentInput.value = ''
    isCompleted.value = false
    typoFlash.stop()
    return fits
  }

  return reactive({
    sentenceIndex,
    wordIndex,
    currentInput,
    skippedKeys,
    skippedWords,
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
    restore,
  })
}
