import { useTimeoutFn } from '@vueuse/core'
import { computed, reactive, ref, shallowRef, toValue } from 'vue'
import type { MaybeRefOrGetter } from 'vue'
import type { AlignedSentence } from '~~/shared/types/corpus'
import { doesCharMatch } from '~~/shared/utils/diacritics'
import { formatWordKey, readSourceKey } from '~~/shared/utils/word-key'

import { AnswerRoute } from '~/utils/practice/answer-route'
import type { TypedShare } from '~/utils/practice/metrics'
import type { PracticeSessionRecord } from '~/utils/storage/snapshot'

interface TranslationSessionOptions {
  /** Sentences to translate, in order. */
  sentences: MaybeRefOrGetter<AlignedSentence[]>
  /** Accents must be typed exactly. @default false */
  strictAccents?: MaybeRefOrGetter<boolean>
  /** Go to the next word on the last letter, without a space. @default false */
  autoAdvance?: MaybeRefOrGetter<boolean>
  /** Called when a sentence is done and another one follows. */
  onSentenceFinished?: (share: TypedShare) => void
  /** Called with the story's word when it was typed in full, not skipped. */
  onWordTyped?: (word: string) => void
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
  /** Wrong letter after the accepted ones. Nothing more can be typed until it is deleted. */
  const wrongLetter = shallowRef('')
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

  const reading = computed(() =>
    activeToken.value
      ? activeRoute.value.read(wordIndex.value, currentInput.value)
      : undefined,
  )
  /** The story's own position, which an alternative does not move. */
  const resumeWordIndex = computed(() => activeToken.value?.index ?? wordIndex.value)

  const activeSpelling = computed(() => reading.value?.spelling ?? '')
  const isWordComplete = computed(() => reading.value?.completed !== undefined)
  /** The last word was skipped, and the sentence stays on show until the person moves on. */
  const isRevealed = computed(
    () =>
      activeToken.value !== undefined &&
      skippedKeys.value.includes(formatWordKey(sentenceIndex.value, activeToken.value.key)),
  )
  const skippedWords = computed(() => {
    const keys = new Set(skippedKeys.value.map(readSourceKey))
    return sentences.value.flatMap((sentence) =>
      sentence.tokens
        .map((token) => ({
          key: formatWordKey(sentence.index, token.index),
          word: token.text,
          gloss: token.gloss ?? '',
          sentence,
        }))
        .filter((item) => keys.has(item.key)),
    )
  })

  function advance() {
    if (activeToken.value && !isRevealed.value && reading.value?.completed) {
      options.onWordTyped?.(activeToken.value.text)
    }
    const alternative = reading.value?.completed?.alternative
    if (alternative) {
      typedRoute.value = activeRoute.value.take(wordIndex.value, alternative)
    }
    currentInput.value = ''
    if (wordIndex.value + 1 < activeRoute.value.length) {
      wordIndex.value += 1
    } else if (sentenceIndex.value + 1 < sentences.value.length) {
      const keys = activeTokens.value.map((token) =>
        formatWordKey(sentenceIndex.value, token.key),
      )
      const skippedCount = keys.filter((key) => skippedKeys.value.includes(key)).length
      sentenceIndex.value += 1
      wordIndex.value = 0
      typedRoute.value = undefined
      options.onSentenceFinished?.({ wordCount: keys.length, skippedCount })
    } else {
      isCompleted.value = true
    }
  }

  /** Move on when the letters finish the word and nothing longer can follow. */
  function advanceIfSettled() {
    const isLastSentence = sentenceIndex.value === sentences.value.length - 1
    const canAdvance = toValue(options.autoAdvance)
      ? reading.value?.isSettled
      : isLastSentence && reading.value?.endsSentence
    if (canAdvance) {
      advance()
    }
  }

  /** The letter that `char` stands for after `input`, if any is accepted there. */
  function findLetter(char: string, input: string) {
    const strictAccents = toValue(options.strictAccents) ?? false
    return activeRoute.value
      .candidates(wordIndex.value, input)
      .map((candidate) => candidate.text[input.length])
      .find(
        (letter) =>
          letter !== undefined &&
          doesCharMatch({ typed: char, expected: letter, strictAccents }),
      )
  }

  function typeChar(char: string) {
    if (!activeToken.value) {
      return
    }
    if (wrongLetter.value) {
      typoFlash.start()
      return
    }
    if (isRevealed.value) {
      if (char === ' ') {
        advance()
      }
      return
    }
    if (char === ' ') {
      if (isWordComplete.value) {
        advance()
      }
      return
    }
    const hasLettersLeft = reading.value?.open.some(
      (candidate) => candidate.text.length > currentInput.value.length,
    )
    if (!hasLettersLeft) {
      return
    }

    totalTypedChars.value += 1
    const expected = findLetter(char, currentInput.value)
    if (!expected) {
      wrongLetter.value = char
      typoFlash.start()
      return
    }
    correctChars.value += 1
    currentInput.value += expected
    advanceIfSettled()
  }

  function backspace() {
    if (wrongLetter.value) {
      wrongLetter.value = ''
    } else {
      currentInput.value = currentInput.value.slice(0, -1)
    }
  }

  /** Fill in the next letter, in place of a wrong one. */
  function peek() {
    if (isRevealed.value) {
      return
    }
    wrongLetter.value = ''
    currentInput.value += activeSpelling.value[currentInput.value.length] ?? ''
    if (toValue(options.autoAdvance)) {
      advanceIfSettled()
    }
  }

  /**
   * Give up on the word and show it. The letters left count as missed, which lowers accuracy. The
   * last word of a sentence waits to be read, and skipping again moves on.
   */
  function skip() {
    const token = activeToken.value
    if (!token) {
      return
    }
    if (isRevealed.value) {
      advance()
      return
    }
    totalTypedChars.value += activeSpelling.value.length - currentInput.value.length
    skippedKeys.value = [...skippedKeys.value, formatWordKey(sentenceIndex.value, token.key)]
    currentInput.value = ''
    wrongLetter.value = ''
    if (wordIndex.value + 1 < activeRoute.value.length) {
      advance()
    }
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
    wrongLetter.value = ''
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
    activeSentence,
    correctChars,
    totalTypedChars,
    activeTokens,
    activeSpelling,
    resumeWordIndex,
    isWordComplete,
    isRevealed,
    isCompleted,
    wrongLetter,
    hasTypoFlash: typoFlash.isPending,
    typeChar,
    backspace,
    peek,
    skip,
    restore,
  })
}
