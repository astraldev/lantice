import { defineStore } from 'pinia'
import { computed } from 'vue'

import type { PlayableStory, PlayableText } from '#shared/types/corpus'
import { createBehaviorExtension } from '~/practice/extensions/behavior'
import type { PracticeExtension } from '~/practice/extensions/practice-extension'
import { createProgressExtension } from '~/practice/extensions/records/progress'
import { createWordRecorderExtension } from '~/practice/extensions/records/word-recorder'
import { createRepeatExtension } from '~/practice/extensions/repeat'
import { createTimerExtension } from '~/practice/extensions/timer'
import { usePracticeHistoryStore } from '~/practice/stores/records/practice-history'
import { useRestsStore } from '~/practice/stores/session/rests'
import { useTypingStore } from '~/practice/stores/typing'
import { useDialogsStore } from '~/stores/dialogs'
import { useSettingsStore } from '~/stores/profile/settings'

/** What the practice page shows: the words, a rest between two parts, or the summary. */
type PracticeStage = 'typing' | 'resting' | 'finished'

export interface SessionOptions {
  /**
   * Times the text. The page needs a pause dialog, which opens when its tab is hidden.
   * @default false
   */
  hasClock?: boolean
}

/** Opens a text on a practice page, with the extensions for that kind of text. */
export const useSessionStore = defineStore('session', () => {
  const settings = useSettingsStore()
  const historyStore = usePracticeHistoryStore()
  const rests = useRestsStore()
  const dialogs = useDialogsStore()
  const typing = useTypingStore('session')

  // To add an extension, write its file in `practice/extensions` and list it here.
  const sharedExtensions: PracticeExtension[] = [
    createBehaviorExtension(),
    createWordRecorderExtension(),
    { isHolding: () => dialogs.isAnyOpen },
  ]
  const roundExtensions = [...sharedExtensions, createRepeatExtension()]
  const timerExtension = createTimerExtension()
  const storyExtensions: PracticeExtension[] = [
    ...sharedExtensions,
    {
      onClose: rests.goOn,
      onSentence: rests.restBetweenParts,
      isHolding: () => rests.isResting,
    },
    timerExtension,
    createProgressExtension(),
  ]

  const stage = computed<PracticeStage>(() => {
    if (typing.core.isCompleted) {
      return 'finished'
    }
    return rests.isResting ? 'resting' : 'typing'
  })
  /** True while words are being typed, not during a rest or in the summary. */
  const isTyping = computed(
    () => (typing.text?.sentences.length ?? 0) > 0 && stage.value === 'typing',
  )
  /** True when no dialog covers the words, so the typing field can take the focus. */
  const takesKeys = computed(() => isTyping.value && !typing.isHeld)

  /**
   * Counts opens and closes. A saved place that arrives after another open or close is
   * ignored.
   */
  let turn = 0

  /** Open a text at its start, or a story where it was left. */
  async function open(next: PlayableText | PlayableStory, options: SessionOptions = {}) {
    turn += 1
    const ownTurn = turn
    if (!('id' in next)) {
      const extensions = options.hasClock
        ? [...roundExtensions, timerExtension]
        : roundExtensions
      typing.open(next, { extensions })
      return
    }
    const saved = await historyStore.findPlace(next)
    if (turn === ownTurn) {
      typing.open(next, { extensions: storyExtensions, saved })
    }
  }

  function close() {
    turn += 1
    typing.close()
  }

  function type(char: string) {
    typing.typeChar(char, settings.strictAccents)
  }

  return {
    stage,
    isTyping,
    takesKeys,
    open,
    close,
    type,
  }
})
