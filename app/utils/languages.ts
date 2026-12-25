import { SUPPORTED_LANGUAGES } from '#shared/data/languages'
import type { LanguageCatalogEntry } from '#shared/data/languages'

/** Languages as choices for a select. */
export const LANGUAGE_OPTIONS = SUPPORTED_LANGUAGES.map((entry) => ({
  value: entry.code,
  label: entry.name,
}))

/** Every language to practice, as text: `French, Japanese or Arabic`. */
export const LANGUAGE_NAMES = new Intl.ListFormat('en-GB', { type: 'disjunction' }).format(
  SUPPORTED_LANGUAGES.map((entry) => entry.name),
)

/** Find a language by its ISO 639-1 code. */
export function findSupportedLanguage(code: string): LanguageCatalogEntry | undefined {
  return SUPPORTED_LANGUAGES.find((entry) => entry.code === code.toLowerCase())
}
