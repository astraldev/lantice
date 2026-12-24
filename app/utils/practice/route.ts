import { CEFR_LEVELS, ENGLISH, SUPPORTED_LANGUAGES } from '~~/shared/data/languages'
import type { LanguageCatalogEntry } from '~~/shared/data/languages'
import type { CefrLevel, StoryDirection } from '~~/shared/types/corpus'

interface PracticePathOptions {
  /** ISO 639-1 language code. */
  language: string
  /** CEFR level. */
  level: CefrLevel
  /** Story to open. @default the first story of the level */
  storyId?: string
  /** Side of the story to type. @default 'from-english' */
  direction?: StoryDirection
}

/** Find a language by its ISO 639-1 code. */
export function findSupportedLanguage(code: string): LanguageCatalogEntry | undefined {
  return SUPPORTED_LANGUAGES.find((entry) => entry.code === code.toLowerCase())
}

/** Find a level by its code in any letter case. */
export function findCefrLevel(code: string): CefrLevel | undefined {
  return CEFR_LEVELS.find((entry) => entry.code === code.toUpperCase())?.code
}

/** Format the practice route for a level, or for one of its stories. */
export function formatPracticePath(options: PracticePathOptions): string {
  const query = new URLSearchParams({
    ...(options.storyId && { story: options.storyId }),
    ...(options.direction === 'to-english' && { to: ENGLISH.code }),
  })
  const path = `/practice/${options.language}/${options.level.toLowerCase()}`
  return query.size > 0 ? `${path}?${query}` : path
}

/** Read the direction from the query of a practice route. */
export function readDirection(query: Record<string, unknown>): StoryDirection {
  return query.to === ENGLISH.code ? 'to-english' : 'from-english'
}
