import { stringify } from 'es-toolkit/query-string'

import { ENGLISH } from '#shared/data/languages'
import type { CefrLevel, StoryDirection } from '#shared/types/corpus'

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

/** Format the practice route for a level, or for one of its stories. */
export function formatPracticePath(options: PracticePathOptions): string {
  const query = stringify({
    story: options.storyId || undefined,
    to: options.direction === 'to-english' ? ENGLISH.code : undefined,
  })
  return `/practice/${options.language}/${options.level.toLowerCase()}${query}`
}

/** Read the direction from the `to` query of a practice route. */
export function readDirection(to: string | undefined): StoryDirection {
  return to === ENGLISH.code ? 'to-english' : 'from-english'
}
