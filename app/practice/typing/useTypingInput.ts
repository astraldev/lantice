import { ref, watch } from 'vue'
import type { ShallowRef } from 'vue'

interface TypingInputOptions {
  /** Field that receives the keys. */
  input: Readonly<ShallowRef<HTMLInputElement | null>>
  /** Letters shown for the active word. The field always contains the same text. */
  readText: () => string
  /**
   * Whether letters count during composition. Android composes every word, so waiting would
   * show nothing.
   */
  takesComposed: () => boolean
  /** Called with each typed character. */
  onType: (char: string) => void
  /** Called for each character that was deleted. */
  onErase: () => void
  /** Called when Alt is pressed on its own. */
  onLoneAlt: () => void
  /** Actions by `KeyboardEvent.key`. Every other key does what the browser does with it. */
  readActions: (event: KeyboardEvent) => Partial<Record<string, () => void>>
}

/**
 * Read letters, deletions and shortcuts from a text field, composed text such as Japanese
 * included.
 */
export function useTypingInput(options: TypingInputOptions) {
  let isComposing = false
  let isAltAlone = false
  /** Text that the keyboard has not finished composing. */
  const composingText = ref('')
  /** Field text that `onType` was already called for. */
  let takenText = ''

  function syncField() {
    const field = options.input.value
    if (!field || (isComposing && !options.takesComposed())) {
      return
    }
    const text = options.readText()
    // Setting the value ends the composition, so text that differs only in case or accents is
    // left alone.
    if (!isComposing || field.value.length !== text.length) {
      isComposing = false
      field.value = text
    }
    takenText = field.value
  }

  function applyFieldChange() {
    const typed = options.input.value?.value ?? ''
    const taken = takenText
    let shared = 0
    while (shared < taken.length && taken[shared] === typed[shared]) {
      shared += 1
    }
    for (let count = shared; count < taken.length; count += 1) {
      options.onErase()
    }
    typeText(typed.slice(shared))
    syncField()
  }

  function typeText(text: string) {
    const before = options.readText()
    let isWordFinished = false
    for (const [position, char] of [...text].entries()) {
      // A keyboard may send letters after the word it suggests. They are not for the next word.
      if (isWordFinished && char !== ' ' && options.takesComposed()) {
        continue
      }
      options.onType(char)
      const shown = options.readText()
      isWordFinished = char !== ' ' && shown === ''

      // A wrong letter blocks typing, so a suggestion after it replaces the whole word.
      if (position === 0 && text.length > 1 && before && shown === before) {
        for (const _ of before) {
          options.onErase()
        }
        typeText(text)
        return
      }
    }
  }

  function onCompositionStart() {
    isComposing = true
  }

  function onCompositionUpdate(event: CompositionEvent) {
    composingText.value = options.takesComposed() ? '' : event.data
  }

  function onCompositionEnd() {
    isComposing = false
    composingText.value = ''
    applyFieldChange()
  }

  function onInput() {
    if (!isComposing || options.takesComposed()) {
      applyFieldChange()
    }
  }

  function onKeydown(event: KeyboardEvent) {
    // On a Mac, Option with a letter types an accent. Only Option on its own shows a letter.
    isAltAlone = event.key === 'Alt'
    if (isAltAlone) {
      event.preventDefault()
      return
    }
    // Safari sends key code 229 for a key that belongs to the composition, without
    // `isComposing`.
    if (event.isComposing || event.keyCode === 229) {
      return
    }
    const action = options.readActions(event)[event.key]
    if (action) {
      event.preventDefault()
      action()
    }
  }

  function onKeyup(event: KeyboardEvent) {
    if (event.key === 'Alt' && isAltAlone) {
      isAltAlone = false
      options.onLoneAlt()
    }
  }

  watch(options.readText, syncField, { flush: 'post' })

  return {
    composingText,
    onCompositionStart,
    onCompositionUpdate,
    onCompositionEnd,
    onInput,
    onKeydown,
    onKeyup,
  }
}
