import type { CefrLevel } from './corpus'

/** User practice preferences stored with a local device account. */
export interface AccountPreferences {
  /** Require exact diacritics when typing. @default false */
  strictAccents: boolean
  /** Display subtle proportional word slots for upcoming words. @default true */
  showWordSlots: boolean
}

/** Local on-device user account stored in IndexedDB. */
export interface LocalAccount {
  /** Stable account identifier. */
  id: string
  /** Editable local profile name. */
  displayName: string
  /** Last selected target language code. */
  targetLanguage: string
  /** Last selected CEFR level. */
  cefrLevel: CefrLevel
  /** Saved practice settings. */
  preferences: AccountPreferences
  /** Creation timestamp in milliseconds. */
  createdAtMs: number
  /** Last modification timestamp in milliseconds. */
  updatedAtMs: number
}

/** Saved progress for a single story session inside IndexedDB. */
export interface PracticeSessionRecord {
  /** Composite key `${accountId}:${storyId}`. */
  id: string
  /** Owning local account id. */
  accountId: string
  /** Story identifier. */
  storyId: string
  /** Story title shown on the profile page. */
  storyTitle: string
  /** ISO 639-1 language code. */
  language: string
  /** CEFR proficiency level. */
  level: CefrLevel
  /** Current sentence cursor index. */
  sentenceIndex: number
  /** Total sentences in the story. */
  sentenceCount: number
  /** Current word cursor index inside the active sentence. */
  wordIndex: number
  /** Active practice time in milliseconds. */
  activeDurationMs: number
  /** Completion status. */
  completed: boolean
  /** True once the story has been finished at least once, even while it is replayed. */
  finishedOnce?: boolean
  /** Keys of skipped words in `${sentenceIndex}:${wordIndex}` format. */
  skippedKeys?: string[]
  /** Correct keystrokes so far. */
  correctChars?: number
  /** All keystrokes so far, including typos. */
  totalTypedChars?: number
  /** Last update timestamp in milliseconds. */
  updatedAtMs: number
}

/** Word skipped during translation practice, saved for review. */
export interface SkippedWordEntry {
  /** Composite key `${accountId}:${language}:${normalizedWord}`. */
  id: string
  /** Owning local account id. */
  accountId: string
  /** ISO 639-1 language code. */
  language: string
  /** Canonical target-language word. */
  word: string
  /** Optional short gloss. */
  gloss: string
  /** Source sentence where the word was skipped. */
  sourceSentence: string
  /** Number of times this word has been skipped. */
  skipCount: number
  /** Last skipped timestamp in milliseconds. */
  updatedAtMs: number
}
