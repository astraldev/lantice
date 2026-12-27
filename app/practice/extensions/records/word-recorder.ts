import type { PlayableText } from '#shared/types/corpus'
import { readSourceKey } from '#shared/utils/word-key'
import type { FinishedWord } from '~/practice/core/typing-core'
import type { PracticeExtension } from '~/practice/extensions/practice-extension'
import { useWordsStore } from '~/practice/stores/records/words'
import { useTypingStore } from '~/practice/stores/typing'
import { findPracticedWord } from '~/practice/word-round'
import { useMeaningsStore } from '~/stores/dictionary/meanings'
import { useWaitingWordsStore } from '~/stores/profile/waiting-words'

/** Save missed words, and words that are typed without help. */
export function createWordRecorderExtension(): PracticeExtension {
  const typing = useTypingStore('session')
  const wordsStore = useWordsStore()
  const waitingWords = useWaitingWordsStore()
  const meanings = useMeaningsStore()

  async function record(finished: FinishedWord, text: PlayableText) {
    const { word, outcome, typed } = finished
    const isEnglish = text.typed.language !== text.language
    // Saved words are never English, so a typed English word changes nothing.
    if (outcome === 'typed') {
      if (!isEnglish) {
        await wordsStore.addTyping({ language: text.language, word: typed })
      }
      return
    }
    // The words of a phrase share the key of one story word, which is missed only once.
    const misses = typing.core.missedKeys.filter((key) => readSourceKey(key) === word.key)
    // In a round, the words around the one it asks for get no strike.
    const asked = findPracticedWord(text.sentences[word.sentenceIndex])
    if ((asked && asked.key !== word.key) || misses.length > 1) {
      return
    }
    if (isEnglish) {
      waitingWords.add({ word, text, reason: outcome })
      return
    }
    const practiceWord = await meanings.findPracticeWord(word, text)
    if (practiceWord) {
      await wordsStore.addMiss(practiceWord, outcome)
    }
  }

  return {
    onWord(finished) {
      if (typing.text) {
        void record(finished, typing.text)
      }
    },
  }
}
