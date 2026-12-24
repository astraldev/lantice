import { useTimeoutFn } from '@vueuse/core'
import { computed, reactive, ref, shallowRef, toValue } from 'vue'
import type { MaybeRefOrGetter } from 'vue'
import type { AlignedSentence } from '~~/shared/types/corpus'
import { doesCharMatch } from '~~/shared/utils/diacritics'
import { formatWordKey, readSourceKey } from '~~/shared/utils/word-key'

import { AnswerRoute } from '~/utils/practice/answer-route'
import type { PracticeSessionRecord } from '~/utils/storage/snapshot'

interface TranslationSessionOptions {
  /** Sentences to translate, in order. */
  sentences: MaybeRefOrGetter<AlignedSentence[]>
  /** Accents must be typed exactly. @default false */
  strictAccents?: MaybeRefOrGetter<boolean>
}

type SavedSession = Pick<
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
  /** Words of the active sentence after an alternative was typed, or none for its own words. */
  const typedRoute = shallowRef<AnswerRoute>()

  const correctChars = ref(0)
  const totalTypedChars = ref(0)

  const isCompleted = shallowRef(false)
  const typoFlash = useTimeoutFn(() => {}, TYPO_FLASH_DURATION_MS, { immediate: false })

  const sentences = computed(() => toValue(options.sentences))
  const activeSentence = computed(() => sentences.value[sentenceIndex.value])
  /** Words to type in the active sentence, with any alternative already chosen in place. */
  const activeRoute = computed(
    () => typedRoute.value ?? AnswerRoute.of(activeSentence.value?.tokens ?? []),
  )
  const activeTokens = computed(() => activeRoute.value.words)
  const activeToken = computed(() =>
    isCompleted.value ? undefined : activeRoute.value.at(wordIndex.value),
  )
  /** What the letters typed so far reach at the active word. */
  const reading = computed(() =>
    activeToken.value
      ? activeRoute.value.read(wordIndex.value, currentInput.value)
      : undefined,
  )
  /** Story word to resume at, since an alternative can move the later words. */
  const resumeWordIndex = computed(() => activeToken.value?.index ?? wordIndex.value)
  const activeSpelling = computed(() => reading.value?.spelling ?? '')
  const isWordComplete = computed(() => reading.value?.completed !== undefined)
  const skippedWords = computed(() => {
    const keys = new Set(skippedKeys.value.map(readSourceKey))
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
    const alternative = reading.value?.completed?.alternative
    if (alternative) {
      typedRoute.value = activeRoute.value.take(wordIndex.value, alternative)
    }
    currentInput.value = ''
    if (wordIndex.value + 1 < activeRoute.value.length) {
      wordIndex.value += 1
    } else if (sentenceIndex.value + 1 < sentences.value.length) {
      sentenceIndex.value += 1
      wordIndex.value = 0
      typedRoute.value = undefined
    } else {
      isCompleted.value = true
    }
  }

  function typeChar(char: string) {
    if (!activeToken.value) {
      return
    }
    if (char === ' ') {
      if (isWordComplete.value) {
        advance()
      }
      return
    }
    const nextLetters = (reading.value?.open ?? [])
      .map((candidate) => candidate.text[currentInput.value.length])
      .filter((letter) => letter !== undefined)
    if (nextLetters.length === 0) {
      return
    }

    totalTypedChars.value += 1
    const strictAccents = toValue(options.strictAccents) ?? false
    const expected = nextLetters.find((letter) =>
      doesCharMatch({ typed: char, expected: letter, strictAccents }),
    )
    if (!expected) {
      typoFlash.start()
      return
    }
    correctChars.value += 1
    currentInput.value += expected
    const isLastSentence = sentenceIndex.value === sentences.value.length - 1
    if (isLastSentence && reading.value?.endsSentence) {
      advance()
    }
  }

  function backspace() {
    currentInput.value = currentInput.value.slice(0, -1)
  }

  /** Fill in the next letter. */
  function peek() {
    currentInput.value += activeSpelling.value[currentInput.value.length] ?? ''
  }

  /** Give up on the word. The letters left count as missed, which lowers accuracy. */
  function skip() {
    const token = activeToken.value
    if (!token) {
      return
    }
    totalTypedChars.value += activeSpelling.value.length - currentInput.value.length
    skippedKeys.value = [...skippedKeys.value, formatWordKey(sentenceIndex.value, token.key)]
    currentInput.value = ''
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
    typedRoute.value = undefined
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
    activeTokens,
    activeSpelling,
    resumeWordIndex,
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
