import { defineStore } from 'pinia'
import { computed, shallowRef } from 'vue'

import { calculateAccuracyPercent } from '~/practice/core/measures'
import type { TypedShare } from '~/practice/core/typing-core'

/** How the person types the open text: the keystrokes and what earned praise. */
export const useBehaviorStore = defineStore('behavior', () => {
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

  return {
    correctChars,
    totalTypedChars,
    accuracyPercent,
    praisedSentence,
  }
})
