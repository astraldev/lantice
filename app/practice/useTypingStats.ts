import { sumBy } from 'es-toolkit'
import { computed } from 'vue'

import { measureTyping, splitStoryTime } from '~/practice/core/measures'
import { useBehaviorStore } from '~/practice/stores/session/behavior'
import { useTimerStore } from '~/practice/stores/session/timer'
import { useTypingStore } from '~/practice/stores/typing'

/** Measure how the person typed the open text, for the screen after its last sentence. */
export function useTypingStats() {
  const behavior = useBehaviorStore()
  const timer = useTimerStore()
  const typing = useTypingStore('session')

  const measured = computed(() =>
    measureTyping({
      wordCount: sumBy(typing.text?.sentences ?? [], (sentence) => sentence.tokens.length),
      skippedCount: typing.core.skippedWords.length,
      activeDurationMs: timer.activeDurationMs,
    }),
  )
  const isMostlyTyped = computed(() => measured.value.isMostlyTyped)
  const stats = computed(() => {
    const { typedCount, wordsPerMinute } = measured.value
    return [
      { id: 'words-typed', label: 'Words typed', parts: [{ value: typedCount, suffix: '' }] },
      {
        id: 'accuracy',
        label: 'Accuracy',
        parts: [{ value: behavior.accuracyPercent, suffix: '%' }],
      },
      {
        id: 'speed',
        label: 'Words a minute',
        parts: [{ value: wordsPerMinute, suffix: '' }],
      },
      { id: 'time', label: 'Time', parts: splitStoryTime(timer.activeDurationMs) },
    ]
  })

  return { stats, isMostlyTyped }
}
