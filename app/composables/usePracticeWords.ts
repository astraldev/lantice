import type { AlignedSentence, PlayableStory } from '~~/shared/types/corpus'
import type { DictionaryEntry } from '~~/shared/types/dictionary'

import { SkippedWordFinder } from '~/utils/practice/skipped-word-finder'
import type { SkippedWordEntry } from '~/utils/storage/snapshot'

/** A word skipped in a story, as the session lists it. */
export interface SkippedWord {
  /** Word as typed in the story. */
  word: string
  /** Short English meaning, or an empty string. */
  gloss: string
  /** Sentence the word is in. */
  sentence: AlignedSentence
}

/** A word to practice later: always in the language practiced, never in English. */
export type PracticeWord = Pick<
  SkippedWordEntry,
  'language' | 'word' | 'gloss' | 'sourceSentence'
>

function lookUp(word: string, language: string) {
  return $fetch<DictionaryEntry[]>(`/api/dictionary/${language}`, { query: { word } })
}

/** Turn skipped words into words to practice, finding the other side's word for English ones. */
export function usePracticeWords() {
  const finder = new SkippedWordFinder(lookUp)

  /** Nothing when an English word has no word of the story's language to stand for it. */
  async function read(skipped: SkippedWord, story: PlayableStory) {
    if (story.direction === 'from-english') {
      return {
        language: story.typed.language,
        word: skipped.word,
        gloss: skipped.gloss,
        sourceSentence: skipped.sentence.sourceText,
      } satisfies PracticeWord
    }
    const found = await finder.find({
      english: skipped.word,
      tokens: skipped.sentence.readTokens ?? [],
      language: story.language,
    })
    return found
      ? ({
          language: story.language,
          word: found.word,
          gloss: found.gloss,
          sourceSentence: skipped.sentence.targetText,
        } satisfies PracticeWord)
      : undefined
  }

  return { read }
}
