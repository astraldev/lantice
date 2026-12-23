/** Supported CEFR proficiency levels. */
export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2'

/** Text reading direction for a target language. */
export type TextDirection = 'ltr' | 'rtl'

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
  /** Text reading direction for the target language. @default 'ltr' */
  dir?: TextDirection
  /** CEFR proficiency band. */
  level: CefrLevel
  /** Target-language story title. */
  title: string
  /** English source title, falling back to the target title when none is provided. */
  sourceTitle: string
  /** Short English description of the story. */
  summary?: string
  /** Estimated reading duration in minutes. */
  readingMinutes?: number
  /** Sentence-aligned story content. */
  sentences: AlignedSentence[]
  /** Total target-language word count. */
  wordCount: number
  /** Target-language special characters shown when strict accents are enabled. */
  accents?: string[]
  /** Open dataset provenance and license metadata. */
  source: StorySource
}

/** Lightweight story listing entry stored inside per-level index files. */
export interface StoryListItem {
  /** Stable story identifier. */
  id: string
  /** ISO 639-1 target language code. */
  language: string
  /** Target language display label. */
  languageLabel: string
  /** Text reading direction for the target language. @default 'ltr' */
  dir?: TextDirection
  /** CEFR proficiency band. */
  level: CefrLevel
  /** Target-language story title. */
  title: string
  /** English source title. */
  sourceTitle: string
  /** Short English description of the story. */
  summary: string
  /** Number of aligned sentences in the story. */
  sentenceCount: number
  /** Total target-language word count. */
  wordCount: number
  /** Estimated reading duration in minutes. */
  readingMinutes: number
  /** Public path to the full story JSON payload. */
  storyPath: string
}

/** Per-language, per-level index stored at `public/corpus/<lang>/<level>/index.json`. */
export interface CorpusLevelIndex {
  /** ISO 639-1 target language code. */
  language: string
  /** Target language display label. */
  languageLabel: string
  /** Text reading direction for the target language. @default 'ltr' */
  dir?: TextDirection
  /** CEFR proficiency band. */
  level: CefrLevel
  /** Number of stories available in this band. */
  storyCount: number
  /** Ordered story summaries for fast listing and selection. */
  stories: StoryListItem[]
}

/** Summary entry for a CEFR level inside `public/corpus/manifest.json`. */
export interface CorpusLevelManifest {
  /** CEFR proficiency band. */
  level: CefrLevel
  /** Number of stories available in this band. */
  storyCount: number
  /** Total target-language words across stories in this band. */
  wordCount: number
  /** Public path to the level index JSON file. */
  indexPath: string
}

/** Summary entry for a target language inside `public/corpus/manifest.json`. */
export interface CorpusLanguageManifest {
  /** ISO 639-1 target language code. */
  code: string
  /** English display name. */
  name: string
  /** Language name in its own script. */
  nativeName: string
  /** Short script emblem rendered in language cards. */
  monogram: string
  /** Writing script name such as Latin, Japanese, or Arabic. */
  script: string
  /** Text reading direction for this language. */
  dir: TextDirection
  /** Authentic sample phrase for onboarding previews. */
  samplePhrase: string
  /** Target-language special characters shown when strict accents are enabled. */
  accents: string[]
  /** Total stories across all levels for this language. */
  storyCount: number
  /** Available CEFR bands ordered from A1 upward. */
  levels: CorpusLevelManifest[]
}

/** Top-level static corpus catalog stored at `public/corpus/manifest.json`. */
export interface CorpusManifest {
  /** Corpus schema version. */
  version: string
  /** ISO 8601 timestamp when the static corpus was generated. */
  generatedAt: string
  /** Total number of stories across all languages and levels. */
  totalStories: number
  /** Dataset attribution notices for all included sources. */
  sources: StorySource[]
  /** Supported languages with available levels and counts. */
  languages: CorpusLanguageManifest[]
}

/** Story sentence shown as a usage example. */
export interface WordExample {
  /** Sentence in the target language. */
  target: string
  /** English sentence. */
  source: string
}

/** Word that appears in at least one story. */
export interface WordIndexEntry {
  /** Dictionary spelling, without sentence-start capitals. */
  word: string
  /** Heading the word is filed under. */
  letter: string
  /** Positions in `sentences` of the shortest sentences that use the word. */
  examples: number[]
}

/** Alphabetical word list stored at `public/corpus/<lang>/words.json`. */
export interface WordIndex {
  /** Sentences shared by all entries. */
  sentences: WordExample[]
  /** Words in alphabetical order. */
  words: WordIndexEntry[]
}
