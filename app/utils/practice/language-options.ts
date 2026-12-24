import { SUPPORTED_LANGUAGES } from '~~/shared/data/languages'

/** Languages as choices for a select. */
export const LANGUAGE_OPTIONS = SUPPORTED_LANGUAGES.map((entry) => ({
  value: entry.code,
  label: entry.name,
}))
