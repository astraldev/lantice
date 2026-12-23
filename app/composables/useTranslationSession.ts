import { useTimeoutFn } from '@vueuse/core'
import { computed, ref, shallowRef, toValue } from 'vue'
import type { MaybeRefOrGetter } from 'vue'
import type { Story } from '~~/shared/types/corpus'
import { doesCharMatch } from '~~/shared/utils/diacritics'
import { listTypedWordKeys } from '~~/shared/utils/sessionProgress'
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
  story: MaybeRefOrGetter<Story | null>
  /** Require exact diacritics when true. @default false */
  strictAccents?: MaybeRefOrGetter<boolean>
}

export interface RestoreSessionOptions {
  /** Zero-based index of the sentence to resume. */
  sentenceIndex: number
  /** Zero-based index of the word to resume. */
  wordIndex: number
  /** Keys of words skipped before this cursor. */
  skippedKeys: string[]
  /** Number of correctly typed characters before resuming. */
  correctChars: number
  /** Total typed characters before resuming. */
  totalTypedChars: number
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

  const currentStory = computed(() => toValue(options.story))
  const activeSentence = computed(() => currentStory.value?.sentences[sentenceIndex.value])
  const activeToken = computed(() => activeSentence.value?.tokens[wordIndex.value])
  const isWordComplete = computed(() => {
    const token = activeToken.value
    return Boolean(token && currentInput.value.length === token.text.length)
  })

  function advance() {
    const story = currentStory.value
    const sentence = activeSentence.value
    if (!story || !sentence) return
    currentInput.value = ''

    if (wordIndex.value + 1 < sentence.tokens.length) {
      wordIndex.value += 1
      return
    }
    if (sentenceIndex.value + 1 < story.sentences.length) {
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
    const story = currentStory.value
    if (!story || isCompleted.value) return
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
      sentenceIndex.value === story.sentences.length - 1 &&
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

  function restore(saved: RestoreSessionOptions): boolean {
    const story = currentStory.value
    if (!story) return false

    const typedKeys = listTypedWordKeys(story.sentences, {
      sentenceIndex: saved.sentenceIndex,
      wordIndex: saved.wordIndex,
      skippedKeys: saved.skippedKeys,
    })
    if (!typedKeys) return false

    const skippedSet = new Set(saved.skippedKeys)
    const restoredSkipped: SkippedWordRecord[] = []
    for (const sentence of story.sentences) {
      for (const token of sentence.tokens) {
        if (!skippedSet.has(formatWordKey(sentence.index, token.index))) continue
        restoredSkipped.push({
          sentenceIndex: sentence.index,
          wordIndex: token.index,
          word: token.text,
          gloss: token.gloss ?? '',
          sourceSentence: sentence.sourceText,
        })
      }
    }

    sentenceIndex.value = saved.sentenceIndex
    wordIndex.value = saved.wordIndex
    currentInput.value = ''
    completedKeys.value = typedKeys
    skippedRecords.value = restoredSkipped
    correctChars.value = saved.correctChars
    totalTypedChars.value = saved.totalTypedChars
    isCompleted.value = false
    typoFlash.stop()
    return true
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
    restore,
    reset,
  }
}
