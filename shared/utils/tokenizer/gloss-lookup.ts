/** Known meaning of a word or phrase. */
export interface VocabGlossEntry {
  /** Form used in the story. */
  surface: string
  /** Dictionary form. */
  lemma?: string | null
  /** Short English meaning. */
  translation: string
}

const OUTER_PUNCT = /^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu
const ELIDED_WORD = /^\p{L}+'(.+)$/u

function normalizeKey(text: string): string {
  return text.normalize('NFC').replaceAll('\u2019', "'").replace(OUTER_PUNCT, '').toLowerCase()
}

/**
 * Finds the meaning of a word. A phrase such as `the house` also gives the meaning of `house`.
 */
export class GlossLookup {
  private readonly exact = new Map<string, string>()
  private readonly fromPhrases = new Map<string, string>()

  /** The first meaning listed for a word wins. */
  constructor(entries: VocabGlossEntry[], stopWords: Set<string>) {
    for (const { surface, lemma, translation } of entries) {
      const gloss = translation.normalize('NFC').trim()
      for (const key of [surface, lemma ?? ''].map(normalizeKey)) {
        if (key && gloss) {
          this.add(key, gloss, stopWords)
        }
      }
    }
  }

  find(word: string): string | undefined {
    const key = word.toLowerCase()
    return this.exact.get(key) ?? this.fromPhrases.get(key)
  }

  private add(key: string, gloss: string, stopWords: Set<string>) {
    const words = key.split(/\s+/)
    if (words.length > 1) {
      const [main, ...others] = words.filter((word) => !stopWords.has(word))
      if (main && others.length === 0) {
        this.addOnce(this.fromPhrases, main, gloss)
      }
      return
    }

    this.addOnce(this.exact, key, gloss)
    const elided = ELIDED_WORD.exec(key)?.[1]
    if (elided) {
      this.addOnce(this.exact, elided, gloss)
    }
  }

  private addOnce(glosses: Map<string, string>, word: string, gloss: string) {
    if (!glosses.has(word)) {
      glosses.set(word, gloss)
    }
  }
}
