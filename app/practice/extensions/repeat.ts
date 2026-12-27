import type { PlayableSentence } from '#shared/types/corpus'
import type { TextWord } from '#shared/types/word'
import type { PracticeExtension } from '~/practice/extensions/practice-extension'
import { useTypingStore } from '~/practice/stores/typing'
import { findPracticedWord } from '~/practice/word-round'

/** Ask for a missed word of a round once more at the end, after another word if there is one. */
export function createRepeatExtension(): PracticeExtension {
  const typing = useTypingStore('session')

  return {
    onWord({ word, outcome }) {
      const sentences = typing.text?.sentences ?? []
      const missed = sentences[word.sentenceIndex]
      // The words around it are typed too, but the sentence does not ask for them.
      const isAskedFor = (item: TextWord) =>
        findPracticedWord(sentences[item.sentenceIndex])?.key === item.key
      if (outcome === 'typed' || !missed || !isAskedFor(word)) {
        return
      }
      const isSameWord = (text = '') => text.toLowerCase() === word.word.toLowerCase()
      const misses = typing.core.wordsToPractice.filter(
        (item) => isSameWord(item.word) && isAskedFor(item),
      )
      if (misses.length > 1) {
        return
      }
      const asksForWord = (sentence: PlayableSentence) =>
        isSameWord(findPracticedWord(sentence)?.text)
      const isLast = sentences.slice(-1).some(asksForWord)
      const other = isLast && sentences.findLast((item) => !asksForWord(item))
      typing.add(other ? [other, missed] : [missed])
    },
  }
}
