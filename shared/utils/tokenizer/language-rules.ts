export interface LanguageRules {
  /** Words are separated by spaces, which also stay around loose punctuation. */
  hasSpaces: boolean
  /** Small words that carry no meaning of their own in a glossary phrase. */
  stopWords: Set<string>
  /** Characters that are written but not typed. */
  ignored?: RegExp
  /** Splits a shortened word from the one it leans on, such as `l'` from `eau`. */
  elision?: RegExp
  /** Decides whether a piece continues the word before it, with no punctuation between them. */
  continuesWord?: (word: string, piece: string) => boolean
}

const DEFAULT_RULES: LanguageRules = { hasSpaces: true, stopWords: new Set() }

const RULES: Partial<Record<string, LanguageRules>> = {
  ar: {
    ...DEFAULT_RULES,
    // Vowel marks and the stretching line.
    ignored: /\p{Mn}|\u0640/gu,
  },
  de: {
    ...DEFAULT_RULES,
    stopWords: new Set(
      'der die das den dem des ein eine einen einem einer und im in am an auf zu zum zur'.split(
        ' ',
      ),
    ),
  },
  es: {
    ...DEFAULT_RULES,
    stopWords: new Set('el la los las un una de del al y en'.split(' ')),
  },
  fr: {
    ...DEFAULT_RULES,
    stopWords: new Set('le la les un une du de des au aux et en à'.split(' ')),
    // Listed one by one, since words such as `aujourd'hui` must stay whole.
    elision: /^((?:[ldcjmnst]|qu|jusqu|lorsqu|puisqu|quoiqu|presqu|quelqu)')(.+)$/iu,
  },
  ja: {
    ...DEFAULT_RULES,
    hasSpaces: false,
    // The segmenter splits after a small tsu or a long vowel mark, in the middle of a word.
    continuesWord: (word, piece) => /^[っッー]$/.test(piece) || /[っッ]$/.test(word),
  },
}

/** Find what sets a language apart when its sentences are split. */
export function findLanguageRules(language: string): LanguageRules {
  return RULES[language] ?? DEFAULT_RULES
}
