import { union } from 'es-toolkit'

import { measureTyping } from '~/practice/core/measures'
import type { PracticeExtension } from '~/practice/extensions/practice-extension'
import { useBehaviorStore } from '~/practice/stores/session/behavior'

/** Follow how the person types: keystrokes, words, and sentences that earn confetti. */
export function createBehaviorExtension(): PracticeExtension {
  const behavior = useBehaviorStore()

  return {
    onOpen(saved) {
      behavior.typedWords = saved?.typedWords ?? []
      behavior.correctChars = saved?.correctChars ?? 0
      behavior.totalTypedChars = saved?.totalTypedChars ?? 0
      behavior.praisedSentence = undefined
    },
    onLetter(isCorrect) {
      behavior.correctChars += isCorrect ? 1 : 0
      behavior.totalTypedChars += 1
    },
    onWord({ outcome, typed, missedCount }) {
      behavior.totalTypedChars += missedCount
      if (outcome === 'typed') {
        behavior.typedWords = union(behavior.typedWords, [typed.toLocaleLowerCase()])
      }
    },
    onSentence(share) {
      if (measureTyping(share).isMostlyTyped) {
        behavior.praisedSentence = share
      }
    },
    save: () => ({
      typedWords: behavior.typedWords,
      correctChars: behavior.correctChars,
      totalTypedChars: behavior.totalTypedChars,
    }),
  }
}
