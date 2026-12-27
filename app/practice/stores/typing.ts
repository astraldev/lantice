import { refAutoReset, useMediaQuery } from '@vueuse/core'
import { defineStore } from 'pinia'
import { computed, shallowRef } from 'vue'

import type { PlayableSentence, PlayableStory, PlayableText } from '#shared/types/corpus'
import { TypingCore } from '~/practice/core/typing-core'
import type { TypingStep } from '~/practice/core/typing-core'
import type { PracticeExtension, SavedTyping } from '~/practice/extensions/practice-extension'

interface OpenOptions {
  /** @default none */
  extensions?: readonly PracticeExtension[]
  /**
   * Place to open the text at. A place that is not in the text is ignored. @default the start
   */
  saved?: SavedTyping
}

function setUpTyping() {
  const text = shallowRef<PlayableText | PlayableStory | null>(null)
  /** The open text when it is a story, not a round of single words. */
  const story = computed(() => (text.value && 'id' in text.value ? text.value : null))
  const currentCore = shallowRef(TypingCore.open())
  const extensions = shallowRef<readonly PracticeExtension[]>([])

  /** On a touch screen, the last letter of a word moves on without a space. */
  const autoAdvance = useMediaQuery('(pointer: coarse)')
  /** Stays true for a moment after a wrong letter. */
  const hasTypoFlash = refAutoReset(false, 200)

  /** True while an extension blocks typing. */
  const isHeld = computed(() => extensions.value.some((extension) => extension.isHolding?.()))

  function open(next: PlayableText | PlayableStory, options: OpenOptions = {}) {
    const { saved } = options
    const fits = saved && next.sentences[saved.sentenceIndex]?.tokens[saved.wordIndex]
    show(next, { ...options, saved: fits ? saved : undefined })
  }

  function close() {
    show(null)
  }

  function restart() {
    show(text.value, { extensions: extensions.value })
  }

  function show(next: PlayableText | PlayableStory | null, options: OpenOptions = {}) {
    const { extensions: nextExtensions = [], saved } = options
    tell((extension) => extension.onClose?.())
    text.value = next
    currentCore.value = TypingCore.open(next?.sentences, saved)
    extensions.value = nextExtensions
    hasTypoFlash.value = false
    tell((extension) => extension.onOpen?.(saved))
  }

  function tell(call: (extension: PracticeExtension) => void) {
    for (const extension of extensions.value) {
      call(extension)
    }
  }

  /** Apply a keystroke to the core, then tell the extensions what it caused. */
  function play(act: (current: TypingCore) => TypingStep) {
    if (!currentCore.value.activeToken || isHeld.value) {
      return
    }
    tell((extension) => extension.onInput?.())
    const { core: next, isCorrect, word, share } = act(currentCore.value)
    currentCore.value = next
    if (isCorrect !== undefined) {
      tell((extension) => extension.onLetter?.(isCorrect))
    }
    if (word) {
      tell((extension) => extension.onWord?.(word))
    }
    if (share) {
      tell((extension) => extension.onSentence?.(share))
    }
  }

  function typeChar(char: string, strictAccents = false) {
    play((current) => current.type(char, { strictAccents, autoAdvance: autoAdvance.value }))
    if (currentCore.value.letters.wrong) {
      hasTypoFlash.value = true
    }
  }

  function backspace() {
    currentCore.value = currentCore.value.erase()
  }

  function peek() {
    play((current) => current.peek({ autoAdvance: autoAdvance.value }))
  }

  function skip() {
    play((current) => current.skip())
  }

  /** Add sentences at the end of the open text. A completed text goes on with them. */
  function add(sentences: PlayableSentence[]) {
    if (!text.value) {
      return
    }
    const { sentences: current } = text.value
    const added = sentences.map((item, offset) => ({
      ...item,
      index: current.length + offset,
    }))
    text.value = { ...text.value, sentences: [...current, ...added] }
    currentCore.value = currentCore.value.add(added)
  }

  function save(): SavedTyping {
    const added = extensions.value.map((extension) => extension.save?.())
    return Object.assign(currentCore.value.place, ...added)
  }

  return {
    text,
    story,
    // A returned ref becomes Pinia state, which the build writes into the page. A class cannot
    // be written.
    core: computed(() => currentCore.value),
    isHeld,
    hasTypoFlash,
    open,
    close,
    restart,
    typeChar,
    backspace,
    peek,
    skip,
    add,
    save,
  }
}

/**
 * Runs the typing core for one text and passes its events to the extensions. Each `owner` gets
 * a separate store, so the demo on the home page does not change the practice session.
 */
export function useTypingStore(owner: string) {
  return defineStore(`typing/${owner}`, setUpTyping)()
}

export type TypingStore = ReturnType<typeof useTypingStore>
