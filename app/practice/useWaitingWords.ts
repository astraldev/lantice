import { useOnline, whenever } from '@vueuse/core'
import { isEqual } from 'es-toolkit'

import type { PracticeWord } from '#shared/types/word'
import { useWordsStore } from '~/practice/stores/records/words'
import { useMeaningsStore } from '~/stores/dictionary/meanings'
import { useWaitingWordsStore } from '~/stores/profile/waiting-words'

/** Save each waiting word once the dictionary knows which word it translates. */
export function useWaitingWords() {
  const waitingWords = useWaitingWordsStore()
  const wordsStore = useWordsStore()
  const meanings = useMeaningsStore()
  const isOnline = useOnline()

  async function saveWaitingWords() {
    while (waitingWords.items[0]) {
      const missed = waitingWords.items[0]
      let practiceWord: PracticeWord | undefined
      try {
        practiceWord = await meanings.findPracticeWord(missed.word, missed.text)
      } catch {
        // The failed word goes last, so the next run starts with another one.
        waitingWords.items.push(...waitingWords.items.splice(0, 1))
        return
      }
      const wasDeleted = !isEqual(waitingWords.items[0], missed)
      if (wasDeleted) {
        continue
      }
      if (practiceWord) {
        await wordsStore.addWord(practiceWord, missed.reason)
      }
      waitingWords.items.shift()
    }
  }

  // Tabs share the list, so only one of them saves it at a time. A failed lookup leaves the rest for
  // the next missed word, connection or visit.
  whenever(
    () => isOnline.value && waitingWords.items.length,
    () =>
      navigator.locks.request('waiting-words', { ifAvailable: true }, async (lock) => {
        if (lock) {
          await saveWaitingWords()
        }
      }),
    { immediate: true },
  )
}
