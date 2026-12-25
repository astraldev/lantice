import { sumBy } from 'es-toolkit'

import { ENGLISH } from '#shared/data/languages.ts'
import type {
  AlignedSentence,
  PlayableSentence,
  PlayableStory,
  Story,
  StoryDirection,
} from '#shared/types/corpus.ts'

import { SentenceTokenizer } from './tokenizer/sentence-tokenizer.ts'

const englishTokenizer = new SentenceTokenizer({ language: ENGLISH.code })

/** Swap the two sides, so the English words are typed. */
function flipSentence(sentence: AlignedSentence): PlayableSentence {
  const tokens = englishTokenizer.tokenize(sentence.sourceText).map((token, position) => {
    const ext = sentence.sourceExt?.[position]
    return ext ? { ...token, ext } : token
  })
  return {
    ...sentence,
    sourceText: sentence.targetText,
    targetText: sentence.sourceText,
    tokens,
    practiceTokens: sentence.tokens,
  }
}

/** Prepare a story for one direction. */
export function orientStory(story: Story, direction: StoryDirection): PlayableStory {
  const translation = { language: story.language, dir: story.dir }
  const english = { language: ENGLISH.code, dir: ENGLISH.dir }
  if (direction === 'from-english') {
    const sentences = story.sentences.map((sentence) => ({
      ...sentence,
      practiceTokens: sentence.tokens,
    }))
    return { ...story, direction, read: english, typed: translation, sentences }
  }

  const sentences = story.sentences.map(flipSentence)
  return {
    ...story,
    direction,
    read: translation,
    typed: english,
    sentences,
    wordCount: sumBy(sentences, (sentence) => sentence.tokens.length),
  }
}
