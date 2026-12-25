import { ENGLISH } from '../data/languages.ts'
import type { AlignedSentence, PlayableStory, Story, StoryDirection } from '../types/corpus.ts'
import { SentenceTokenizer } from './tokenizer/sentence-tokenizer.ts'

const englishTokenizer = new SentenceTokenizer({ language: ENGLISH.code })

/** Make the English words the ones to type, with their stored extensions. */
function flipSentence(sentence: AlignedSentence): AlignedSentence {
  const tokens = englishTokenizer.tokenize(sentence.sourceText).map((token, position) => {
    const ext = sentence.sourceExt?.[position]
    return ext ? { ...token, ext } : token
  })
  return {
    ...sentence,
    sourceText: sentence.targetText,
    targetText: sentence.sourceText,
    tokens,
    readTokens: sentence.tokens,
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
