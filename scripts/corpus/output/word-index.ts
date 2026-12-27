import { uniq } from 'es-toolkit'

import type { Story, WordIndex, WordIndexEntry } from '#shared/types/corpus.ts'

/** Sentences kept for each word, shortest first. */
const MAX_EXAMPLES = 5

const WORD_PATTERN = /^\p{L}[\p{L}\p{M}'’-]*$/u
const KANA_PATTERN = /^[\u3041-\u3096\u30A1-\u30FA]/u
/** Letters with marks that are their own entry in the alphabet. */
const OWN_LETTERS: Record<string, string> = { es: 'ñ', no: 'å', ru: 'й' }

interface WordUse {
  text: string
  isSentenceStart: boolean
  sentenceIndex: number
}

function sentenceLength(sentences: WordIndex['sentences'], index: number): number {
  return sentences[index]?.target.length ?? 0
}

/** Remove the capital of a sentence start. Returns `null` for a name, which is not listed. */
function resolveSpelling(key: string, uses: WordUse[], language: string): string | null {
  if (uses.some((use) => use.text === key)) {
    return key
  }
  const midSentence = uses.find((use) => !use.isSentenceStart)
  if (language === 'de') {
    return (midSentence ?? uses[0])?.text ?? null
  }
  return midSentence ? null : key
}

function readLetter(word: string, language: string): string {
  if (language === 'ja') {
    return readJapaneseLetter(word)
  }
  if (language === 'ar') {
    return readArabicLetter(word)
  }

  const first = [...word.toLocaleLowerCase(language)][0] ?? ''
  const base = OWN_LETTERS[language] === first ? first : first.normalize('NFD').charAt(0)
  return base.toLocaleUpperCase(language)
}

function readJapaneseLetter(word: string): string {
  if (!KANA_PATTERN.test(word)) {
    return '漢字'
  }
  const code = word.charCodeAt(0)
  // Hiragana sits 0x60 below katakana in Unicode.
  return code >= 0x30a1 ? String.fromCharCode(code - 0x60) : word.charAt(0)
}

function readArabicLetter(word: string): string {
  const stem = word.replace(/^ال/u, '')
  const first = (stem.length >= 3 ? stem : word).charAt(0)
  return first.replace(/[أإآ]/u, 'ا')
}

/** Build the alphabetical word list for one language from its stories. */
export function buildWordIndex(stories: Story[], language: string): WordIndex {
  const sentences: WordIndex['sentences'] = []
  const usesByWord = new Map<string, WordUse[]>()

  for (const sentence of stories.flatMap((story) => story.sentences)) {
    const sentenceIndex = sentences.length
    sentences.push({ target: sentence.targetText, source: sentence.sourceText })
    for (const token of sentence.tokens) {
      if (!WORD_PATTERN.test(token.text)) {
        continue
      }
      const key = token.text.toLocaleLowerCase(language)
      const uses = usesByWord.get(key) ?? []
      uses.push({ text: token.text, isSentenceStart: token.index === 0, sentenceIndex })
      usesByWord.set(key, uses)
    }
  }

  const usedSentences: WordIndex['sentences'] = []
  const newIndexes = new Map<number, number>()
  const words: WordIndexEntry[] = []
  const collator = new Intl.Collator(language)

  for (const [key, uses] of usesByWord) {
    const word = resolveSpelling(key, uses, language)
    if (!word) {
      continue
    }

    const examples = uniq(uses.map((use) => use.sentenceIndex))
      .toSorted((a, b) => sentenceLength(sentences, a) - sentenceLength(sentences, b))
      .slice(0, MAX_EXAMPLES)
      .map((index) => {
        const sentence = sentences[index]
        const known = newIndexes.get(index)
        if (known !== undefined || !sentence) {
          return known ?? 0
        }
        newIndexes.set(index, usedSentences.length)
        return usedSentences.push(sentence) - 1
      })
    words.push({ word, letter: readLetter(word, language), examples })
  }

  return {
    sentences: usedSentences,
    words: words.toSorted(
      (a, b) => collator.compare(a.letter, b.letter) || collator.compare(a.word, b.word),
    ),
  }
}
