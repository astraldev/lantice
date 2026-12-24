import { ref, shallowRef, watch } from 'vue'
import type { ShallowRef } from 'vue'

const SAFARI_COMPOSITION_KEY_CODE = 229

interface TypingInputOptions {
  /** Field that receives the keys. */
  input: Readonly<ShallowRef<HTMLInputElement | null>>
  /** Letters shown for the current word, which the field always holds. */
  readText: () => string
  /** Whether letters count while the keyboard still composes them, as Android does with every word. */
  takesComposed: () => boolean
  /** Called with each typed character. */
  onType: (char: string) => void
  /** Called for each character that was deleted. */
  onErase: () => void
  /** Called when Alt is pressed on its own. */
  onLoneAlt: () => void
  /** Actions by `KeyboardEvent.key`. Other keys keep their normal meaning. */
  readActions: (event: KeyboardEvent) => Partial<Record<string, () => void>>
}

/** Read characters and shortcuts from a field, including composed text such as Japanese. */
export function useTypingInput(options: TypingInputOptions) {
  const isComposing = shallowRef(false)
  const isAltAlone = shallowRef(false)
  /** Composed text that waits for the keyboard. */
  const composingText = ref('')
  /** Field text already passed on, with one character for each letter shown. */
  let takenText = ''

  function syncField() {
    const field = options.input.value
    if (!field || (isComposing.value && !options.takesComposed())) {
      return
    }
    const text = options.readText()
    // A new value ends the composition, so one that differs only in case or accents can stay.
    if (!isComposing.value || field.value.length !== text.length) {
      isComposing.value = false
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
    for (const char of typed.slice(shared)) {
      options.onType(char)
    }
    syncField()
  }

  function onCompositionStart() {
    isComposing.value = true
  }

  function onCompositionUpdate(event: CompositionEvent) {
    composingText.value = options.takesComposed() ? '' : event.data
  }

  function onCompositionEnd() {
    isComposing.value = false
    composingText.value = ''
    applyFieldChange()
  }

  function onInput() {
    if (!isComposing.value || options.takesComposed()) {
      applyFieldChange()
    }
  }

  function onKeydown(event: KeyboardEvent) {
    // Option with a letter types an accent on a Mac, so only a lone press counts.
    isAltAlone.value = event.key === 'Alt'
    if (isAltAlone.value) {
      event.preventDefault()
      return
    }
    // Safari sends this key code while text is composed, before compositionend.
    if (event.isComposing || event.keyCode === SAFARI_COMPOSITION_KEY_CODE) {
      return
    }
    const action = options.readActions(event)[event.key]
    if (action) {
      event.preventDefault()
      action()
    }
  }

  function onKeyup(event: KeyboardEvent) {
    if (event.key === 'Alt' && isAltAlone.value) {
      isAltAlone.value = false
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
