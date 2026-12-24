import type { CefrLevel, LanguageCode, TextDirection } from '../types/corpus'

/** Language that has stories. */
export interface LanguageCatalogEntry {
  /** ISO 639-1 language code. */
  code: LanguageCode
  /** English name. */
  name: string
  /** Name in its own script. */
  nativeName: string
  /** Short emblem shown on language cards. */
  monogram: string
  /** Reading direction. */
  dir: TextDirection
  /** Special characters offered while exact accents are on. */
  accents: string[]
}

interface CefrLevelDescriptor {
  /** CEFR band. */
  code: CefrLevel
  /** Plain-language name. */
  label: string
  /** Reading difficulty in one sentence. */
  summary: string
}

/** Other side of every story. */
export const ENGLISH = { code: 'en', name: 'English', dir: 'ltr' } as const

/** Language shown until one is picked. */
export const DEFAULT_LANGUAGE: LanguageCatalogEntry = {
  code: 'fr',
  name: 'French',
  nativeName: 'Français',
  monogram: 'Fr',
  dir: 'ltr',
  accents: [...'éèêëàâçùûôîïœ'],
}

/** Languages in display order. Every one has stories at every level. */
export const SUPPORTED_LANGUAGES: LanguageCatalogEntry[] = [
  DEFAULT_LANGUAGE,
  {
    code: 'ja',
    name: 'Japanese',
    nativeName: '日本語',
    monogram: '日',
    dir: 'ltr',
    accents: [],
  },
  {
    code: 'no',
    name: 'Norwegian',
    nativeName: 'Norsk',
    monogram: 'No',
    dir: 'ltr',
    accents: [...'æøå'],
  },
  {
    code: 'es',
    name: 'Spanish',
    nativeName: 'Español',
    monogram: 'Es',
    dir: 'ltr',
    accents: [...'áéíóúüñ'],
  },
  {
    code: 'de',
    name: 'German',
    nativeName: 'Deutsch',
    monogram: 'De',
    dir: 'ltr',
    accents: [...'äöüß'],
  },
  {
    code: 'ar',
    name: 'Arabic',
    nativeName: 'العربية',
    monogram: 'عر',
    dir: 'rtl',
    accents: [...'أإآةىئؤء'],
  },
]

/** Levels from easiest to hardest. */
export const CEFR_LEVELS: CefrLevelDescriptor[] = [
  {
    code: 'A0',
    label: 'Starter',
    summary: 'First words and very short sentences.',
  },
  {
    code: 'A1',
    label: 'Beginner',
    summary: 'Short everyday sentences and core vocabulary.',
  },
  {
    code: 'A2',
    label: 'Elementary',
    summary: 'Routine stories and simple past or future phrasing.',
  },
  {
    code: 'B1',
    label: 'Intermediate',
    summary: 'Connected narratives on familiar topics.',
  },
  {
    code: 'B2',
    label: 'Upper intermediate',
    summary: 'Longer stories with nuanced phrasing and idioms.',
  },
]
