import { defineStore } from 'pinia'
import { computed, shallowRef } from 'vue'

import type { PlayableText } from '#shared/types/corpus'
import type { TextWord } from '#shared/types/word'
import { useMeaningsStore } from '~/stores/dictionary/meanings'

interface ShownWord {
  word: string
  /** ISO 639-1 language code. */
  language: string
  /** The tapped English word, when this is the word it translates. */
  reference?: string
}

/** The dialog that shows what a tapped word means. */
export const useWordPanelStore = defineStore('word-panel', () => {
  const meanings = useMeaningsStore()

  const shownWord = shallowRef<ShownWord | null>(null)
  const isOpen = computed(() => shownWord.value !== null)
  let lastTapped: Omit<TextWord, 'gloss'> | undefined

  /** Show a tapped word. For an English word, show the word it translates if one is found. */
  async function open(tapped: Omit<TextWord, 'gloss'>, text: PlayableText) {
    lastTapped = tapped
    const { word } = tapped
    const isEnglish = text.typed.language !== text.language
    const practiced = isEnglish
      ? await meanings.findPracticedToken(tapped, text).catch(() => undefined)
      : undefined
    // During the lookup, another word was tapped or the text was closed.
    if (lastTapped !== tapped) {
      return
    }
    shownWord.value = practiced
      ? { word: practiced.text, language: text.language, reference: word }
      : { word, language: text.typed.language }
  }

  /** Show a word as it is. */
  function show(shown: Pick<ShownWord, 'word' | 'language'>) {
    const { word, language } = shown
    lastTapped = undefined
    shownWord.value = { word, language }
  }

  function close() {
    lastTapped = undefined
    shownWord.value = null
  }

  return { shownWord, isOpen, open, show, close }
})
