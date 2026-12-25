import type { Story } from '#shared/types/corpus'

/** Words to type in one sentence. */
export function listWords(story: Story, sentenceIndex: number): string[] {
  return story.sentences[sentenceIndex]?.tokens.map((token) => token.text) ?? []
}

/** Words to type in the whole story. */
export function listAllWords(story: Story): string[] {
  return story.sentences.flatMap((_, index) => listWords(story, index))
}
