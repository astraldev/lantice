/** Supported CEFR proficiency levels. */
export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2'

/** Single target-language word token inside an aligned story sentence. */
export interface TargetWordToken {
  /** Zero-based token index inside the sentence. */
  index: number
  /** Canonical target-language word with accents and casing. */
  text: string
  /** Optional accepted alternate spellings for the token. */
  alternates?: string[]
  /** Punctuation or elision prefix rendered before the word, such as `l'`. */
  leadingPunct?: string
  /** Punctuation suffix rendered after the word, such as `,` or `.`. */
  trailingPunct?: string
  /** Short English gloss displayed when inspecting a skipped word. */
  gloss?: string
}

/** English source sentence paired with its tokenized target-language translation. */
export interface AlignedSentence {
  /** Zero-based sentence index inside the story. */
  index: number
  /** Zero-based paragraph index for visual grouping. */
  paragraphIndex: number
  /** Source English sentence displayed to the user. */
  sourceText: string
  /** Full reference translation in the target language. */
  targetText: string
  /** Pre-tokenized words making up the reference translation. */
  tokens: TargetWordToken[]
}

/** Attribution metadata for a story's open dataset source. */
export interface StorySource {
  /** Dataset or collection name. */
  dataset: string
  /** Open license identifier permitting public redistribution. */
  license: string
  /** Canonical attribution URL. */
  attributionUrl: string
}

/** Graded story ready for English-to-target translation typing. */
export interface Story {
  /** Stable story identifier. */
  id: string
  /** ISO 639-1 target language code. */
  language: string
  /** Target language display label. */
  languageLabel: string
  /** CEFR proficiency band. */
  level: CefrLevel
  /** Target-language story title. */
  title: string
  /** English source title. */
  sourceTitle: string
  /** Sentence-aligned story content. */
  sentences: AlignedSentence[]
  /** Total target-language word count. */
  wordCount: number
  /** Target-language special characters shown when strict accents are enabled. */
  accents?: string[]
  /** Open dataset provenance and license metadata. */
  source: StorySource
}
