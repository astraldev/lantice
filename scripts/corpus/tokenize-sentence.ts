import type { TargetWordToken } from '../../shared/types/corpus.ts'

/** Known meaning of a word or phrase. */
export interface VocabGlossEntry {
  /** Form used in the story. */
  surface: string
  /** Dictionary form. */
  lemma?: string | null
  /** Short English meaning. */
  translation: string
}

export interface TokenizeSentenceOptions {
  /** Sentence in the target language. */
  text: string
  /** ISO 639-1 language code. */
  language: string
  /** Meanings that belong to this sentence. */
  sentenceVocab?: VocabGlossEntry[]
  /** Meanings from the rest of the story, used second. */
  storyVocab?: VocabGlossEntry[]
}

type FindGloss = (...keys: string[]) => string | undefined

const WORD_CHAR = /[\p{L}\p{N}]/u
/** Punctuation before a word, the word, and punctuation after it. */
const CHUNK = /^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/su
const INTERNAL_CURLY_APOSTROPHE = /(?<=[\p{L}\p{N}])\u2019(?=[\p{L}\p{N}])/gu
const PUNCT_JOINING_WORDS = /([—–\u201d»])(?=[\p{L}\p{N}])/gu
const ELISION = /^\p{L}+'([\p{L}\p{N}].*)$/u
const FRENCH_ELISION =
  /^((?:[ldcjmnst]|qu|jusqu|lorsqu|puisqu|quoiqu|presqu|quelqu)')([\p{L}\p{N}].*)$/iu
const ARABIC_MARKS = /\p{Mn}|\u0640/gu
const OPENING_PUNCT = new Set('«“„‘‚"¿¡([「『（')
const PHRASE_STOP_WORDS = new Set(
  (
    'der die das den dem des ein eine einen einem einer und im in am an auf zu zum zur ' +
    'le la les un une du de au aux et en à el los las una del al y'
  ).split(' '),
)
const japaneseSegmenter = new Intl.Segmenter('ja', { granularity: 'word' })

/** Split a sentence into the words people type, with punctuation and meanings attached. */
export function tokenizeSentence(options: TokenizeSentenceOptions): TargetWordToken[] {
  const { language, sentenceVocab = [], storyVocab = [] } = options
  const text = options.text
    .normalize('NFC')
    .replace(INTERNAL_CURLY_APOSTROPHE, "'")
    .replace(PUNCT_JOINING_WORDS, '$1 ')
    .trim()
  const glosses = [buildGlossLookup(sentenceVocab), buildGlossLookup(storyVocab)]

  const findGloss: FindGloss = (...keys) =>
    glosses
      .flatMap((lookup) => keys.map((key) => lookup.get(key)))
      .find((gloss) => gloss !== undefined)

  if (language === 'ja') {
    return tokenizeJapanese(text, findGloss)
  }
  return tokenizeSpaced(text, language, findGloss)
}

function tokenizeSpaced(
  text: string,
  language: string,
  findGloss: FindGloss,
): TargetWordToken[] {
  const tokens: TargetWordToken[] = []
  let leading = ''

  for (const chunk of text.split(/\s+/)) {
    const previous = tokens.at(-1)
    if (!WORD_CHAR.test(chunk)) {
      if (previous && !OPENING_PUNCT.has(chunk)) {
        appendSpacedPunct(previous, chunk)
      } else {
        leading += /^[«—–]$/.test(chunk) ? `${chunk} ` : chunk
      }
      continue
    }

    const [, before = '', rawWord = '', trailingPunct = ''] = CHUNK.exec(chunk) ?? []
    const fullWord = language === 'ar' ? rawWord.replace(ARABIC_MARKS, '') : rawWord
    const elision = language === 'fr' ? FRENCH_ELISION.exec(fullWord) : null
    const word = elision?.[2] ?? fullWord
    tokens.push(
      createToken({
        index: tokens.length,
        text: word,
        leadingPunct: leading + before + (elision?.[1] ?? ''),
        trailingPunct,
        gloss: findGloss(fullWord.toLowerCase(), word.toLowerCase()),
      }),
    )
    leading = ''
  }

  const last = tokens.at(-1)
  if (last && leading) {
    appendSpacedPunct(last, leading.trim())
  }
  return tokens
}

function tokenizeJapanese(text: string, findGloss: FindGloss): TargetWordToken[] {
  const tokens: TargetWordToken[] = []
  let leading = ''
  let joinsPrevious = false

  for (const { segment, isWordLike } of japaneseSegmenter.segment(text)) {
    const piece = segment.trim()
    if (!piece) {
      continue
    }
    const previous = tokens.at(-1)

    if (!isWordLike || !WORD_CHAR.test(piece)) {
      joinsPrevious = false
      if (previous && !OPENING_PUNCT.has(piece)) {
        appendPunct(previous, piece)
      } else {
        leading += piece
      }
      continue
    }

    // The segmenter splits after a small tsu or a long vowel mark, in the middle of a word.
    const isSmallTsu = /^[っッ]$/.test(piece)
    const canJoin = previous && !leading && !previous.trailingPunct
    if (canJoin && (joinsPrevious || isSmallTsu || piece === 'ー')) {
      previous.text += piece
      joinsPrevious = isSmallTsu
      continue
    }

    joinsPrevious = false
    tokens.push(
      createToken({
        index: tokens.length,
        text: piece,
        leadingPunct: leading,
        gloss: findGloss(piece),
      }),
    )
    leading = ''
  }

  const last = tokens.at(-1)
  if (last && leading) {
    appendPunct(last, leading)
  }
  return tokens
}

/** Leave out empty fields to keep story files small. */
function createToken(token: TargetWordToken): TargetWordToken {
  const { index, text, leadingPunct, trailingPunct, gloss } = token
  return {
    index,
    text,
    ...(leadingPunct && { leadingPunct }),
    ...(trailingPunct && { trailingPunct }),
    ...(gloss && { gloss }),
  }
}

function appendPunct(token: TargetWordToken, punct: string) {
  token.trailingPunct = (token.trailingPunct ?? '') + punct
}

function appendSpacedPunct(token: TargetWordToken, punct: string) {
  appendPunct(token, /^[,.]/.test(punct) ? punct : ` ${punct}`)
}

/** Index meanings by word. A phrase counts for its only content word, after exact matches. */
function buildGlossLookup(entries: VocabGlossEntry[]): Map<string, string> {
  const exact: [string, string][] = []
  const fromPhrases: [string, string][] = []

  for (const { surface, lemma, translation } of entries) {
    const gloss = translation.normalize('NFC').trim()
    if (!gloss) {
      continue
    }
    for (const key of [surface, lemma ?? ''].map(normalizeGlossKey).filter(Boolean)) {
      const parts = key.split(/\s+/)
      if (parts.length === 1) {
        exact.push([key, gloss])
        const elided = ELISION.exec(key)?.[1]
        if (elided) {
          exact.push([elided, gloss])
        }
        continue
      }
      const content = parts.filter((part) => !PHRASE_STOP_WORDS.has(part))
      if (content.length === 1 && content[0]) {
        fromPhrases.push([content[0], gloss])
      }
    }
  }
  // Later entries win in a Map, so the first meaning listed goes in last.
  return new Map([...exact, ...fromPhrases].toReversed())
}

function normalizeGlossKey(raw: string): string {
  const text = raw.normalize('NFC').replace(INTERNAL_CURLY_APOSTROPHE, "'")
  return (CHUNK.exec(text)?.[2] ?? '').toLowerCase()
}
