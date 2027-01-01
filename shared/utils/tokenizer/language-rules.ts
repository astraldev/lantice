export interface LanguageRules {
  /** Whether spaces separate the words. */
  hasSpaces: boolean
  /** Words to ignore in a glossary phrase, such as `the` in `the house`. */
  stopWords: Set<string>
  /** Characters that are written but not typed. */
  ignored?: RegExp
  /** Matches a shortened word before another, such as `l'` in `l'eau`. */
  elision?: RegExp
  /** Whether a piece belongs to the word directly before it. */
  continuesWord?: (word: string, piece: string) => boolean
}

const RULES: Partial<Record<string, LanguageRules>> = {
  ar: {
    hasSpaces: true,
    stopWords: new Set(),
    // Vowel marks, and the tatweel that stretches a word.
    ignored: /\p{Mn}|\u0640/gu,
  },
  de: {
    hasSpaces: true,
    stopWords: new Set(
      'der die das den dem des ein eine einen einem einer und im in am an auf zu zum zur'.split(
        ' ',
      ),
    ),
  },
  en: {
    hasSpaces: true,
    stopWords: new Set('a an the of to in at and'.split(' ')),
  },
  es: {
    hasSpaces: true,
    stopWords: new Set('el la los las un una de del al y en'.split(' ')),
  },
  fr: {
    hasSpaces: true,
    stopWords: new Set('le la les un une du de des au aux et en à'.split(' ')),
    // A list, because a general rule would split words such as `aujourd'hui`.
    elision: /^((?:[ldcjmnst]|qu|jusqu|lorsqu|puisqu|quoiqu|presqu|quelqu)')(.+)$/iu,
  },
  ja: {
    hasSpaces: false,
    stopWords: new Set(),
    // The segmenter splits after a small tsu or a long vowel mark, in the middle of a word.
    continuesWord: (word, piece) => /^[っッー]$/.test(piece) || /[っッ]$/.test(word),
  },
  ru: {
    hasSpaces: true,
    stopWords: new Set('в во на с со к ко у о об от до из за по и'.split(' ')),
  },
}

/** Find the word-splitting rules of a language. */
export function findLanguageRules(language: string): LanguageRules {
  return RULES[language] ?? { hasSpaces: true, stopWords: new Set() }
}
