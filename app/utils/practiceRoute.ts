import { SUPPORTED_LANGUAGES } from '~~/shared/data/languages'
import type { LanguageCatalogEntry } from '~~/shared/data/languages'
import type { CefrLevel } from '~~/shared/types/corpus'

/** Find a supported language catalog entry by its ISO 639-1 code. */
export function findSupportedLanguage(code: string): LanguageCatalogEntry | undefined {
  const normalized = code.toLowerCase()
  return SUPPORTED_LANGUAGES.find((entry) => entry.code === normalized)
}

/** Format the practice route for a language and level, optionally opening a specific story. */
export function formatPracticePath(
  language: string,
  level: CefrLevel,
  storyId?: string,
): string {
  const path = `/practice/${language.toLowerCase()}/${level.toLowerCase()}`
  return storyId ? `${path}?story=${encodeURIComponent(storyId)}` : path
}
