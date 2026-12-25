import type { TokenExtensions } from '../data/token-extensions'

/** CEFR levels, after an easier `A0` for first words. */
export type CefrLevel = 'A0' | 'A1' | 'A2' | 'B1' | 'B2'

/** ISO 639-1 code of a language that has stories. */
export type LanguageCode = 'fr' | 'ja' | 'no' | 'es' | 'de' | 'ar'

/** Whether people type the translation of the English text, or English itself. */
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
  /** Extensions on the English words by position, since those words are not stored. */
  sourceExt?: Record<number, TokenExtensions>
  /** Words of the sentence being read, set when English is typed. */
  readTokens?: TargetWordToken[]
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

/** Story set up for one direction. `sourceText` is read and `tokens` are typed. */
export interface PlayableStory extends Story {
  /** Direction the sentences are in. */
  direction: StoryDirection
  /** Side shown to the reader. */
  read: TextSide
  /** Side the reader types. */
  typed: TextSide
}

/** Story as listed in `public/corpus/<lang>/<level>/index.json`. */
export interface StoryListItem extends StoryDetails {
  /** Number of sentences. */
  sentenceCount: number
  /** Up to 12 words that no earlier story in the language used, at A0 and A1. */
  newWords?: string[]
}

/** Stories available for one language. */
export interface CorpusLanguage {
  /** ISO 639-1 language code. */
  code: string
  /** Stories across all levels. */
  storyCount: number
  /** Stories at each level, easiest first. */
  levels: { level: CefrLevel; storyCount: number }[]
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
