import type { CefrLevel, Story } from '../../shared/types/corpus.ts'
import { WORD_PATTERN } from './word-index.ts'

const NEW_WORD_LIST = {
  levels: new Set<CefrLevel>(['A0', 'A1']),
  maxWords: 12,
}

/** Words of each beginner story that no story before it in the list used, by story id. */
export function findNewWords(stories: Story[], language: string): Map<string, string[]> {
  const known = new Set<string>()
  const newWords = new Map<string, string[]>()
  for (const story of stories) {
    const words = new Set(
      story.sentences
        .flatMap((sentence) => sentence.tokens)
        .filter((token) => WORD_PATTERN.test(token.text))
        .map((token) => token.text.toLocaleLowerCase(language)),
    )
    if (NEW_WORD_LIST.levels.has(story.level)) {
      const unseen = [...words].filter((word) => !known.has(word))
      newWords.set(story.id, unseen.slice(0, NEW_WORD_LIST.maxWords))
    }
    for (const word of words) {
      known.add(word)
    }
  }
  return newWords
}
