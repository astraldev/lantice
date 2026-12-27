import type { TokenExtensions } from '#shared/data/corpus/token-extensions.ts'

/** CEFR levels, after an easier `A0` for first words. */
export type CefrLevel = 'A0' | 'A1' | 'A2' | 'B1' | 'B2'

/** ISO 639-1 code of a language that has stories. */
export type LanguageCode = 'fr' | 'ja' | 'no' | 'es' | 'de' | 'ar' | 'ru'

/** `from-english` types the translation, and `to-english` types the English text. */
export type StoryDirection = 'from-english' | 'to-english'

/** Text reading direction. */
export type TextDirection = 'ltr' | 'rtl'

/** One word of a sentence, with the punctuation around it. */
export interface TargetWordToken {
  /** Position in the sentence. */
  index: number
  /** Word with accents and casing. */
  text: string
  /** Punctuation or elision before the word, such as `l'`. */
  leadingPunct?: string
  /** Punctuation after the word, such as `,`. */
  trailingPunct?: string
  /** Short English meaning. */
  gloss?: string
  /** Extra data on the word, such as other wording that counts as correct. */
  ext?: TokenExtensions
}

/** English sentence paired with its translation. */
export interface AlignedSentence {
  /** Position in the story. */
  index: number
  /** English sentence. */
  sourceText: string
  /** Translation. */
  targetText: string
  /** Words of the translation. */
  tokens: TargetWordToken[]
  /**
   * Extra data on the English words, by position. The build does not store those words
   * themselves.
   */
  sourceExt?: Record<number, TokenExtensions>
}

/** Credit for a story collection. */
export interface StorySource {
  /** Collection name. */
  dataset: string
  /** Open license identifier. */
  license: string
  /** Page to credit. */
  attributionUrl: string
}

interface StoryDetails {
  /** Stable identifier. */
  id: string
  /** ISO 639-1 language code. */
  language: string
  /** Reading direction of the translation. */
  dir: TextDirection
  /** CEFR band. */
  level: CefrLevel
  /** Title in the target language. */
  title: string
  /** Short English description. */
  summary: string
  /** Number of words to type. */
  wordCount: number
}

/** Story stored at `public/corpus/<lang>/<level>/<id>.json`. */
export interface Story extends StoryDetails {
  /** English title, or the target title when there is none. */
  sourceTitle: string
  /** Sentences in reading order. */
  sentences: AlignedSentence[]
  /** Where the story comes from. */
  source: StorySource
}

/** Language and reading direction of one side of a story. */
interface TextSide {
  /** ISO 639-1 language code. */
  language: string
  /** Reading direction. */
  dir: TextDirection
}

/** The part of a sentence to type, in a round of saved words. Positions are those of its tokens. */
export interface SentenceGap {
  /** Position of the first word to type. */
  start: number
  /** Position after the last word to type. */
  end: number
  /** Position of the word that is practiced. */
  wordIndex: number
}

/** A sentence in one direction. The person reads `sourceText` and types `tokens`. */
export interface PlayableSentence extends AlignedSentence {
  /** The words in the practiced language, whether they are read or typed. */
  practiceTokens: TargetWordToken[]
  /** The part to type, when the other words are filled in. */
  gap?: SentenceGap
}

/** Sentences to type, from one story or from several. */
export interface PlayableText {
  /** ISO 639-1 code of the language being practiced. */
  language: string
  /** The side to read. */
  read: TextSide
  /** The side to type. */
  typed: TextSide
  /** Sentences in reading order. */
  sentences: PlayableSentence[]
}

/** A story in one direction. */
export interface PlayableStory extends Omit<Story, 'sentences'>, PlayableText {
  /** Direction of the sentences. */
  direction: StoryDirection
}

/** Story as listed in `public/corpus/<lang>/<level>/index.json`. */
export interface StoryListItem extends StoryDetails {
  /** Number of sentences. */
  sentenceCount: number
}

/** Stories available for one language. */
export interface CorpusLanguage {
  /** ISO 639-1 language code. */
  code: string
  /** Stories across all levels. */
  storyCount: number
  /** Size of the stories and the word list. */
  byteCount: number
  /** Stories at each level, easiest first. */
  levels: { level: CefrLevel; storyCount: number }[]
}

/** One level of a language, which has a folder of its own in `public/corpus`. */
export interface CorpusLevel {
  /** ISO 639-1 language code. */
  language: string
  /** CEFR level. */
  level: CefrLevel
}

/** Catalog stored at `public/corpus/manifest.json`. */
export interface CorpusManifest {
  /** Collections to credit. */
  sources: StorySource[]
  /** Languages in display order. */
  languages: CorpusLanguage[]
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
