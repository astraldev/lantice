import { sumBy } from 'es-toolkit'
import { defineStore } from 'pinia'
import { computed, shallowRef } from 'vue'

import { useTypingStore } from '~/practice/stores/typing'

/**
 * Find the sentences that start a new part, so that all parts have about the same number of
 * words.
 */
function findPartStarts(
  sentences: readonly { tokens: readonly unknown[] }[],
  maxWords: number,
): number[] {
  const total = sumBy(sentences, (sentence) => sentence.tokens.length)
  const share = total / Math.ceil(total / maxWords)
  const starts: number[] = []
  let words = 0
  for (const [index, sentence] of sentences.entries()) {
    if (words >= share * (starts.length + 1)) {
      starts.push(index)
    }
    words += sentence.tokens.length
  }
  return starts
}

/** The parts of a long story, and the rest between two of them. */
export const useRestsStore = defineStore('rests', () => {
  const typing = useTypingStore('session')
  const { maxPartWords } = useAppConfig().story

  const isResting = shallowRef(false)

  const partStarts = computed(() => findPartStarts(typing.text?.sentences ?? [], maxPartWords))
  const partCount = computed(() => partStarts.value.length + 1)
  const finishedPartCount = computed(
    () => partStarts.value.filter((start) => start <= typing.core.sentenceIndex).length,
  )

  /** Rest if the active sentence starts a new part. */
  function restBetweenParts() {
    isResting.value = partStarts.value.includes(typing.core.sentenceIndex)
  }

  function goOn() {
    isResting.value = false
  }

  return { isResting, partCount, finishedPartCount, restBetweenParts, goOn }
})
