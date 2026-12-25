import { defineStore } from 'pinia'
import { computed, shallowRef } from 'vue'

import { calculateAccuracyPercent } from '~/practice/core/measures'
import type { TypedShare } from '~/practice/core/typing-core'

/** How the person types the open text: the keystrokes, the words and what earned praise. */
export const useBehaviorStore = defineStore('behavior', () => {
  /** Each different word that was typed without help, in lower case. */
  const typedWords = shallowRef<string[]>([])
  const correctChars = shallowRef(0)
  /** All keystrokes, typos included, and the missing letters of skipped words. */
  const totalTypedChars = shallowRef(0)
  /** The last finished sentence that was mostly typed, which earns confetti. */
  const praisedSentence = shallowRef<TypedShare>()

  const accuracyPercent = computed(() =>
    calculateAccuracyPercent({
      correctChars: correctChars.value,
      totalTypedChars: totalTypedChars.value,
    }),
  )

  return { typedWords, correctChars, totalTypedChars, accuracyPercent, praisedSentence }
})
