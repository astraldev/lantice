import type { CefrLevel, TextDirection } from '../types/corpus'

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
  /** Writing script used by the language. */
  script: string
  /** Text reading direction for the target language. */
  dir: TextDirection
  /** Authentic sample sentence preview shown during onboarding. */
  samplePhrase: string
  /** Special characters shown in the strict-accents bar. */
  accents: string[]
  /** CEFR bands bundled for this language. */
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

/** Target languages supported by the static open-dataset corpus. */
export const SUPPORTED_LANGUAGES: LanguageCatalogEntry[] = [
  {
    code: 'fr',
    name: 'French',
    nativeName: 'Français',
    monogram: 'Fr',
    script: 'Latin',
    dir: 'ltr',
    samplePhrase: "Aujourd'hui, il fait beau à Paris.",
    accents: ['é', 'è', 'ê', 'ë', 'à', 'â', 'ç', 'ù', 'û', 'ô', 'î', 'ï', 'œ'],
    levels: ['A1', 'A2', 'B1', 'B2'],
    available: true,
  },
  {
    code: 'ja',
    name: 'Japanese',
    nativeName: '日本語',
    monogram: '日',
    script: 'Japanese',
    dir: 'ltr',
    samplePhrase: '朝の静かな公園をゆっくり歩きます。',
    accents: [],
    levels: ['A1', 'A2', 'B1', 'B2'],
    available: true,
  },
  {
    code: 'no',
    name: 'Norwegian',
    nativeName: 'Norsk',
    monogram: 'No',
    script: 'Latin',
    dir: 'ltr',
    samplePhrase: 'Om morgenen drikker jeg kaffe ved vinduet.',
    accents: ['æ', 'ø', 'å'],
    levels: ['A1', 'A2', 'B1', 'B2'],
    available: true,
  },
  {
    code: 'es',
    name: 'Spanish',
    nativeName: 'Español',
    monogram: 'Es',
    script: 'Latin',
    dir: 'ltr',
    samplePhrase: 'Por la mañana, tomo café en la plaza.',
    accents: ['á', 'é', 'í', 'ó', 'ú', 'ü', 'ñ'],
    levels: ['A1', 'A2', 'B1', 'B2'],
    available: true,
  },
  {
    code: 'de',
    name: 'German',
    nativeName: 'Deutsch',
    monogram: 'De',
    script: 'Latin',
    dir: 'ltr',
    samplePhrase: 'Am Morgen gehe ich in die Bäckerei.',
    accents: ['ä', 'ö', 'ü', 'ß'],
    levels: ['A1', 'A2', 'B1', 'B2'],
    available: true,
  },
  {
    code: 'ar',
    name: 'Arabic',
    nativeName: 'العربية',
    monogram: 'عر',
    script: 'Arabic',
    dir: 'rtl',
    samplePhrase: 'في الصباح أقرأ قصة قصيرة مع الشاي.',
    accents: ['أ', 'إ', 'آ', 'ة', 'ى', 'ئ', 'ؤ', 'ء'],
    levels: ['A1', 'A2', 'B1', 'B2'],
    available: true,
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
    available: true,
  },
  {
    code: 'B1',
    label: 'Intermediate',
    summary: 'Connected narratives on familiar topics.',
    tier: 3,
    available: true,
  },
  {
    code: 'B2',
    label: 'Upper intermediate',
    summary: 'Longer stories with nuanced phrasing and idioms.',
    tier: 4,
    available: true,
  },
]
