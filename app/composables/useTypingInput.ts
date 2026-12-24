import { ref, shallowRef, watch } from 'vue'
import type { ShallowRef } from 'vue'

const SAFARI_COMPOSITION_KEY_CODE = 229
/** Japanese text is converted while it is composed, so it is not final before the keyboard says so. */
const CONVERTED_TEXT = /[\p{scx=Hira}\p{scx=Kana}\p{scx=Han}]/u

interface TypingInputOptions {
  /** Field that receives the keys. */
  input: Readonly<ShallowRef<HTMLInputElement | null>>
  /** Letters accepted so far in the current word, which the field always holds. */
  readText: () => string
  /** Whether composed text finishes the word, so it is taken without waiting for the keyboard. */
  finishesWord: (text: string) => boolean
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
  /** Text still being composed. */
  const composingText = ref('')

  function syncField() {
    const field = options.input.value
    if (field && !isComposing.value) {
      field.value = options.readText()
    }
  }

  function applyFieldChange() {
    const typed = options.input.value?.value ?? ''
    const accepted = options.readText()
    let shared = 0
    while (shared < accepted.length && accepted[shared] === typed[shared]) {
      shared += 1
    }
    for (let count = shared; count < accepted.length; count += 1) {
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
    composingText.value = event.data
  }

  function onCompositionEnd() {
    isComposing.value = false
    composingText.value = ''
    applyFieldChange()
  }

  function onInput() {
    const text = options.input.value?.value ?? ''
    // Android composes every word, and would otherwise hand it over only after a space.
    if (isComposing.value && !CONVERTED_TEXT.test(text) && options.finishesWord(text)) {
      onCompositionEnd()
    } else if (!isComposing.value) {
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
