import type { StoryListItem } from '#shared/types/corpus'

interface CustomRoundOptions {
  /** Stories of the level. */
  stories: StoryListItem[]
  /** `story` takes every sentence from one story. */
  order: 'mixed' | 'story'
  /** Number of sentences the person wants. */
  sentenceCount: number
  /** Numbers of sentences to choose from, smallest first. */
  offered: readonly number[]
}

/** Lower the number of sentences to the largest one on offer that a single story can fill. */
export function fitSentenceCount(options: CustomRoundOptions): number {
  const { stories, order, sentenceCount, offered } = options
  if (order === 'mixed') {
    return sentenceCount
  }
  const longest = Math.max(...stories.map((story) => story.sentenceCount))
  // Nothing fits while the stories are loading.
  return (
    offered.findLast((count) => count <= Math.min(sentenceCount, longest)) ?? sentenceCount
  )
}
