import type { PlayableText } from '#shared/types/corpus'
import type { FinishedWord } from '~/practice/core/typing-core'
import type { PracticeExtension } from '~/practice/extensions/practice-extension'
import { useWordsStore } from '~/practice/stores/records/words'
import { useTypingStore } from '~/practice/stores/typing'
import { useMeaningsStore } from '~/stores/dictionary/meanings'
import { useWaitingWordsStore } from '~/stores/profile/waiting-words'

/** Save missed words, and count how often a saved word is typed without help. */
export function createWordRecorderExtension(): PracticeExtension {
  const typing = useTypingStore('session')
  const wordsStore = useWordsStore()
  const waitingWords = useWaitingWordsStore()
  const meanings = useMeaningsStore()

  async function record(finished: FinishedWord, text: PlayableText) {
    const { word, outcome } = finished
    const isEnglish = text.typed.language !== text.language
    // Saved words are never English, so a typed English word changes nothing.
    if (outcome === 'typed') {
      if (!isEnglish) {
        await wordsStore.countTyping({ language: text.language, word: word.word })
      }
      return
    }
    if (isEnglish) {
      waitingWords.add({ word, text, reason: outcome })
      return
    }
    const practiceWord = await meanings.findPracticeWord(word, text)
    if (practiceWord) {
      await wordsStore.addWord(practiceWord, outcome)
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
