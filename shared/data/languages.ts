import type { LanguageCode, TextDirection } from '#shared/types/corpus.ts'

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
  /** Special characters to show as buttons while exact accents are on. */
  accents: string[]
}

/** The language every story is translated from or to. */
export const ENGLISH = { code: 'en', name: 'English', dir: 'ltr' } as const

/**
 * Languages in display order, each with stories at every level. The first one is the default.
 */
export const SUPPORTED_LANGUAGES: [LanguageCatalogEntry, ...LanguageCatalogEntry[]] = [
  {
    code: 'fr',
    name: 'French',
    nativeName: 'Français',
    monogram: 'Fr',
    dir: 'ltr',
    accents: [...'éèêëàâçùûôîïœ'],
  },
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
  {
    code: 'ru',
    name: 'Russian',
    nativeName: 'Русский',
    monogram: 'Ру',
    dir: 'ltr',
    accents: [...'ёй'],
  },
]
