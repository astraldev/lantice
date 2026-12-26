import { useLocalStorage } from '@vueuse/core'
import { defineStore, skipHydrate } from 'pinia'

import type { PlayableText } from '#shared/types/corpus'
import type { TextWord, WordOutcome } from '#shared/types/word'

export interface MissedWord {
  /** The word, with its position in `text`. */
  word: TextWord
  /** The text it was missed in. */
  text: PlayableText
  /** Whether it was skipped, or shown letter by letter. */
  reason: Exclude<WordOutcome, 'typed'>
}

/** Missed English words, until the dictionary finds the words they translate. */
export const useWaitingWordsStore = defineStore('waiting-words', () => {
  const items = useLocalStorage<MissedWord[]>('waiting-words', [])

  /** Keep a word with only its own sentence. */
  function add(missed: MissedWord) {
    const { word, text, reason } = missed
    items.value.push({
      word: { ...word, sentenceIndex: 0 },
      text: {
        ...text,
        sentences: text.sentences.slice(word.sentenceIndex, word.sentenceIndex + 1),
      },
      reason,
    })
  }

  return { items: skipHydrate(items), add }
})
