import { ENGLISH } from '../data/languages.ts'
import type { AlignedSentence, PlayableStory, Story, StoryDirection } from '../types/corpus.ts'
import { SentenceTokenizer } from './tokenizer/sentence-tokenizer.ts'

const englishTokenizer = new SentenceTokenizer({ language: ENGLISH.code })

function flipSentence(sentence: AlignedSentence): AlignedSentence {
  return {
    ...sentence,
    sourceText: sentence.targetText,
    targetText: sentence.sourceText,
    tokens: englishTokenizer.tokenize(sentence.sourceText),
  }
}

/** Set which side of a story is read and which is typed. */
export function orientStory(story: Story, direction: StoryDirection): PlayableStory {
  const translation = { language: story.language, dir: story.dir }
  const english = { language: ENGLISH.code, dir: ENGLISH.dir }
  if (direction === 'from-english') {
    return { ...story, direction, read: english, typed: translation }
  }

  const sentences = story.sentences.map(flipSentence)
  return {
    ...story,
    direction,
    read: translation,
    typed: english,
    sentences,
    wordCount: sentences.reduce((sum, sentence) => sum + sentence.tokens.length, 0),
  }
}
