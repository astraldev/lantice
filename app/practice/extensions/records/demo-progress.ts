import { useTimeoutFn } from '@vueuse/core'
import { watch } from 'vue'

import type { TypingPlace } from '~/practice/core/typing-core'
import type { PracticeExtension } from '~/practice/extensions/practice-extension'
import { useTypingStore } from '~/practice/stores/typing'

interface DemoProgressOptions {
  /** Save the place in the phrase. */
  savePlace: (place: TypingPlace) => void
  /** Save that the phrase is finished. */
  finishPhrase: () => void
  /** Show the phrase at the saved place. */
  openNext: () => void
}

/** Save the place in the story on the home page, and bring the next phrase after a pause. */
export function createDemoProgressExtension(options: DemoProgressOptions): PracticeExtension {
  const { nextPhraseDelayMs } = useAppConfig().demo
  const typing = useTypingStore('demo')
  const nextPhrase = useTimeoutFn(options.openNext, nextPhraseDelayMs, { immediate: false })

  // Follows the place and not the finished words, because the core does not report a word that was
  // typed with a little help.
  watch(
    [() => typing.core.wordIndex, () => typing.core.isCompleted],
    ([wordIndex, isCompleted]) => {
      if (isCompleted) {
        options.finishPhrase()
        nextPhrase.start()
      } else if (wordIndex > 0) {
        options.savePlace(typing.core.place)
      }
    },
  )

  return { onClose: nextPhrase.stop }
}
