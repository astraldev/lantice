import { CEFR_LEVELS, SUPPORTED_LANGUAGES } from '~~/shared/data/languages'
import type { LanguageCatalogEntry } from '~~/shared/data/languages'
import type { CefrLevel } from '~~/shared/types/corpus'

/** Find a language by its ISO 639-1 code. */
export function findSupportedLanguage(code: string): LanguageCatalogEntry | undefined {
  return SUPPORTED_LANGUAGES.find((entry) => entry.code === code.toLowerCase())
}

/** Find a level by its code in any letter case. */
export function findCefrLevel(code: string): CefrLevel | undefined {
  return CEFR_LEVELS.find((entry) => entry.code === code.toUpperCase())?.code
}

/** Format the practice route for a level, or for one of its stories. */
export function formatPracticePath(
  language: string,
  level: CefrLevel,
  storyId?: string,
): string {
  const path = `/practice/${language}/${level.toLowerCase()}`
  return storyId ? `${path}?story=${encodeURIComponent(storyId)}` : path
}
