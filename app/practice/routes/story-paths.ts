import { stringify } from 'es-toolkit/query-string'

import { CEFR_LEVELS } from '#shared/data/cefr-levels'
import { ENGLISH } from '#shared/data/languages'
import type { CefrLevel, CorpusLevel, StoryDirection } from '#shared/types/corpus'

/** What an address says about a story. */
export interface StoryAddress extends CorpusLevel {
  /** Id of the story. The first one of the level opens when it is empty. */
  storyId: string | undefined
  /** Side of the story to type. @default 'from-english' */
  direction?: StoryDirection
}

/** Addresses of the pages that open a story. */
export const storyPaths = {
  /** The Stories page, with `storyId` open. */
  list(storyId?: string): string {
    return `/practice${stringify({ story: storyId || undefined })}`
  },

  /** The page to type a story. */
  typing(address: StoryAddress): string {
    const query = stringify({
      story: address.storyId || undefined,
      to: address.direction === 'to-english' ? ENGLISH.code : undefined,
    })
    return `/practice/${address.language}/${address.level.toLowerCase()}${query}`
  },

  /** The page to read a whole story. */
  reading(address: StoryAddress): string {
    return `/practice/read${formatQuery(address)}`
  },

  /** The page to set a story up before it starts. */
  setup(address: StoryAddress): string {
    return `/practice/setup${formatQuery(address)}`
  },
}

function formatQuery(address: StoryAddress): string {
  return stringify({
    lang: address.language,
    level: address.level.toLowerCase(),
    story: address.storyId,
  })
}

/** Read a level from an address. */
export function readLevel(text: string | undefined): CefrLevel | undefined {
  return CEFR_LEVELS.find((entry) => entry.code === text?.toUpperCase())?.code
}
