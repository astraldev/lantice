import type { FinishedWord, TypedShare, TypingPlace } from '~/practice/core/typing-core'
import type { PracticeSessionRecord } from '~/utils/storage/profile/profile-schema'

/** The saved place in a text, with the values that extensions add in `save`. */
export type SavedTyping = TypingPlace &
  Partial<
    Pick<
      PracticeSessionRecord,
      'typedWords' | 'correctChars' | 'totalTypedChars' | 'activeDurationMs'
    >
  >

/**
 * A feature that reacts to typing, such as the timer. It keeps its state in a store and only
 * connects that store to typing. Extensions do not import each other.
 */
export interface PracticeExtension {
  /** A text was opened, at `saved` if it was left before. */
  onOpen?: (saved?: SavedTyping) => void
  /** The text is closed or replaced. */
  onClose?: () => void
  /** The person typed, asked for a letter or skipped, and it is about to be applied. */
  onInput?: () => void
  /** A letter was typed. */
  onLetter?: (isCorrect: boolean) => void
  /** A word was typed or skipped. */
  onWord?: (finished: FinishedWord) => void
  /** A sentence was finished, and the next one is active. */
  onSentence?: (share: TypedShare) => void
  /** Typing is blocked while this returns true, for example during a rest. */
  isHolding?: () => boolean
  /** Values to save with the place, which `onOpen` gets back. */
  save?: () => Partial<SavedTyping>
}
