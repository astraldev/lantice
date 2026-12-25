import type { PlayableText } from '#shared/types/corpus'
import type { FinishedWord } from '~/practice/core/typing-core'
import type { PracticeExtension } from '~/practice/extensions/practice-extension'
import { useWordsStore } from '~/practice/stores/records/words'
import { useTypingStore } from '~/practice/stores/typing'
import { useMeaningsStore } from '~/stores/dictionary/meanings'

/** Save missed words, and count how often a saved word is typed without help. */
export function createWordRecorderExtension(): PracticeExtension {
  const meanings = useMeaningsStore()
  const typing = useTypingStore('session')
  const wordsStore = useWordsStore()

  async function record(finished: FinishedWord, text: PlayableText) {
    const { word, outcome } = finished
    if (outcome !== 'typed') {
      const missed = await meanings.findPracticeWord(word, text)
      if (missed) {
        await wordsStore.addWord(missed, outcome)
      }
      return
    }
    // Saved words are never English, so a typed English word changes nothing.
    if (text.typed.language === text.language) {
      await wordsStore.countTyping({ language: text.language, word: word.word })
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
