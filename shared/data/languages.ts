import type { CefrLevel } from '../types/corpus'

/** Supported target language entry in the static corpus catalog. */
export interface LanguageCatalogEntry {
  /** ISO 639-1 language code. */
  code: string
  /** English display name. */
  name: string
  /** Language name written in its own script. */
  nativeName: string
  /** Short script emblem rendered in language cards. */
  monogram: string
  /** Authentic sample sentence preview shown during onboarding. */
  samplePhrase: string
  /** CEFR bands planned for this language. */
  levels: CefrLevel[]
  /** True when at least one playable story is bundled. */
  available: boolean
}

/** CEFR proficiency level descriptor shown during onboarding. */
export interface CefrLevelDescriptor {
  /** CEFR band code. */
  code: CefrLevel
  /** Short plain-language name for the band. */
  label: string
  /** One-sentence description of reading and typing difficulty. */
  summary: string
  /** Visual difficulty tier from 1 to 4. */
  tier: 1 | 2 | 3 | 4
  /** True when stories for this band are playable. */
  available: boolean
}

/** Target languages supported by the MeloLingua corpus. */
export const SUPPORTED_LANGUAGES: LanguageCatalogEntry[] = [
  {
    code: 'fr',
    name: 'French',
    nativeName: 'Français',
    monogram: 'Fr',
    samplePhrase: "Aujourd'hui, il fait beau à Paris.",
    levels: ['A1', 'A2', 'B1', 'B2'],
    available: true,
  },
  {
    code: 'es',
    name: 'Spanish',
    nativeName: 'Español',
    monogram: 'Es',
    samplePhrase: 'Por la mañana, tomo café en la plaza.',
    levels: ['A1', 'A2', 'B1', 'B2'],
    available: false,
  },
  {
    code: 'de',
    name: 'German',
    nativeName: 'Deutsch',
    monogram: 'De',
    samplePhrase: 'Am Morgen gehe ich in die Bäckerei.',
    levels: ['A1', 'A2', 'B1', 'B2'],
    available: false,
  },
  {
    code: 'it',
    name: 'Italian',
    nativeName: 'Italiano',
    monogram: 'It',
    samplePhrase: 'Ogni mattina leggo un libro al parco.',
    levels: ['A1', 'A2', 'B1', 'B2'],
    available: false,
  },
  {
    code: 'ko',
    name: 'Korean',
    nativeName: '한국어',
    monogram: '한',
    samplePhrase: '오늘 아침에는 날씨가 정말 좋습니다.',
    levels: ['A1', 'A2', 'B1', 'B2'],
    available: false,
  },
  {
    code: 'ru',
    name: 'Russian',
    nativeName: 'Русский',
    monogram: 'Ру',
    samplePhrase: 'Утром я пью чай и читаю рассказ.',
    levels: ['A1', 'A2', 'B1', 'B2'],
    available: false,
  },
]

/** CEFR proficiency options shown in onboarding. */
export const CEFR_LEVELS: CefrLevelDescriptor[] = [
  {
    code: 'A1',
    label: 'Beginner',
    summary: 'Short everyday sentences and core vocabulary.',
    tier: 1,
    available: true,
  },
  {
    code: 'A2',
    label: 'Elementary',
    summary: 'Routine stories and simple past or future phrasing.',
    tier: 2,
    available: false,
  },
  {
    code: 'B1',
    label: 'Intermediate',
    summary: 'Connected narratives on familiar topics.',
    tier: 3,
    available: false,
  },
  {
    code: 'B2',
    label: 'Upper intermediate',
    summary: 'Longer stories with nuanced phrasing and idioms.',
    tier: 4,
    available: false,
  },
]
