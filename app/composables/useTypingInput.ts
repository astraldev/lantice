import { ref, shallowRef } from 'vue'
import type { ShallowRef } from 'vue'

const SAFARI_COMPOSITION_KEY_CODE = 229

interface TypingInputOptions {
  /** Field that receives the keys. It stays empty. */
  input: Readonly<ShallowRef<HTMLInputElement | null>>
  /** Called with each typed character. */
  onType: (char: string) => void
  /** Called when Alt is pressed on its own. */
  onLoneAlt: () => void
  /** Actions by `KeyboardEvent.key`. Other keys keep their normal meaning. */
  readActions: (event: KeyboardEvent) => Partial<Record<string, () => void>>
}

/** Read characters and shortcuts from a field, including composed text such as Japanese. */
export function useTypingInput(options: TypingInputOptions) {
  const isComposing = shallowRef(false)
  const isAltAlone = shallowRef(false)
  /** Text still being composed. */
  const composingText = ref('')

  function typeText(text: string) {
    for (const char of text) {
      options.onType(char)
    }
    if (options.input.value) {
      options.input.value.value = ''
    }
  }

  function onCompositionStart() {
    isComposing.value = true
  }

  function onCompositionUpdate(event: CompositionEvent) {
    composingText.value = event.data
  }

  function onCompositionEnd(event: CompositionEvent) {
    isComposing.value = false
    composingText.value = ''
    typeText(event.data)
  }

  function onInput() {
    if (!isComposing.value) {
      typeText(options.input.value?.value ?? '')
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
