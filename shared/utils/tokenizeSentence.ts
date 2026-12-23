import type { TargetWordToken } from '../types/corpus'

/** Contextual vocabulary gloss item used to enrich tokenized target words. */
export interface VocabGlossEntry {
  /** Surface form as it appears in the story text. */
  surface: string
  /** Optional base dictionary lemma. */
  lemma?: string
  /** Short English translation or gloss. */
  translation: string
}

/** Input options for tokenizing a target-language sentence. */
export interface TokenizeSentenceOptions {
  /** Target-language sentence text. */
  text: string
  /** ISO 639-1 target language code. */
  language: string
  /** Vocabulary entries scoped specifically to this sentence. */
  sentenceVocab?: VocabGlossEntry[]
  /** Fallback vocabulary entries scoped to the whole story. */
  storyVocab?: VocabGlossEntry[]
}

const WORD_CHAR_PATTERN = /[\p{L}\p{N}]/u
const LEADING_PUNCT_PATTERN = /^([^\p{L}\p{N}]+)/u
const TRAILING_PUNCT_PATTERN = /([^\p{L}\p{N}]+)$/u
const INTERNAL_CURLY_APOSTROPHE = /(?<=[\p{L}\p{N}])\u2019(?=[\p{L}\p{N}])/gu
const INTERNAL_SPLIT_PUNCT_PATTERN = /([—–\u201d»])(?=[\p{L}\p{N}])/gu
const ELISION_SPLIT_PATTERN = /^([\p{L}]+['\u2019])([\p{L}\p{N}].*)$/u
const ARABIC_DIACRITICS_PATTERN = /\p{Mn}|\u0640/gu

const OPENING_STANDALONE_PUNCT = new Set([
  '«',
  '“',
  '„',
  '‘',
  '‚',
  '"',
  '¿',
  '¡',
  '(',
  '[',
  '「',
  '『',
  '（',
])

const FRENCH_ELISION_PREFIXES: ReadonlySet<string> = new Set([
  "l'",
  "d'",
  "c'",
  "j'",
  "m'",
  "n'",
  "s'",
  "t'",
  "qu'",
  "jusqu'",
  "lorsqu'",
  "puisqu'",
  "quoiqu'",
  "presqu'",
  "quelqu'",
])

const PHRASE_STOP_WORDS = new Set([
  'der',
  'die',
  'das',
  'den',
  'dem',
  'des',
  'ein',
  'eine',
  'einen',
  'einem',
  'einer',
  'und',
  'im',
  'in',
  'am',
  'an',
  'auf',
  'zu',
  'zum',
  'zur',
  'le',
  'la',
  'les',
  'un',
  'une',
  'du',
  'de',
  'au',
  'aux',
  'et',
  'en',
  'à',
  'el',
  'los',
  'las',
  'una',
  'del',
  'al',
  'y',
])

const japaneseSegmenter = new Intl.Segmenter('ja', { granularity: 'word' })

function normalizeGlossKey(raw: string): string {
  return raw
    .normalize('NFC')
    .replace(INTERNAL_CURLY_APOSTROPHE, "'")
    .replace(LEADING_PUNCT_PATTERN, '')
    .replace(TRAILING_PUNCT_PATTERN, '')
    .toLowerCase()
    .trim()
}

function buildGlossLookup(entries: VocabGlossEntry[]): Map<string, string> {
  const exact = new Map<string, string>()
  const phraseParts = new Map<string, string>()

  for (const entry of entries) {
    const translation = entry.translation.normalize('NFC').trim()
    if (!translation) continue

    const candidates = [entry.surface, entry.lemma].filter((value): value is string =>
      Boolean(value && value.trim()),
    )

    for (const candidate of candidates) {
      const normalized = normalizeGlossKey(candidate)
      if (!normalized) continue

      const parts = normalized.split(/\s+/)
      if (parts.length === 1) {
        if (!exact.has(normalized)) exact.set(normalized, translation)
        const elisionMatch = ELISION_SPLIT_PATTERN.exec(normalized)
        if (elisionMatch?.[2] && !exact.has(elisionMatch[2])) {
          exact.set(elisionMatch[2], translation)
        }
        continue
      }

      const contentParts = parts.filter((part) => !PHRASE_STOP_WORDS.has(part))
      if (contentParts.length === 1 && contentParts[0]) {
        const key = contentParts[0]
        if (!phraseParts.has(key)) phraseParts.set(key, translation)
      }
    }
  }

  for (const [key, value] of phraseParts) {
    if (!exact.has(key)) exact.set(key, value)
  }

  return exact
}

function splitElision(
  word: string,
  language: string,
): { elisionPrefix: string; wordText: string } {
  if (language.toLowerCase() !== 'fr') return { elisionPrefix: '', wordText: word }

  const match = ELISION_SPLIT_PATTERN.exec(word)
  if (!match?.[1] || !match[2]) return { elisionPrefix: '', wordText: word }

  const normalizedPrefix = match[1].replace('\u2019', "'")
  if (!FRENCH_ELISION_PREFIXES.has(normalizedPrefix.toLowerCase())) {
    return { elisionPrefix: '', wordText: word }
  }

  return { elisionPrefix: normalizedPrefix, wordText: match[2] }
}

function formatStandaloneLeading(chunk: string): string {
  if (chunk === '«' || chunk === '—' || chunk === '–') return `${chunk} `
  return chunk
}

function formatStandaloneTrailing(chunk: string, existingTrailing: string): string {
  if (chunk.startsWith(',') || chunk.startsWith('.')) {
    return `${existingTrailing}${chunk}`
  }
  return existingTrailing ? `${existingTrailing} ${chunk}` : ` ${chunk}`
}

function tokenizeJapanese(
  normalizedText: string,
  sentenceGlosses: Map<string, string>,
  storyGlosses: Map<string, string>,
): TargetWordToken[] {
  const rawSegments = [...japaneseSegmenter.segment(normalizedText)]
  const tokens: TargetWordToken[] = []
  let pendingLeading = ''
  let mergeNextIntoPrevious = false

  for (const part of rawSegments) {
    const piece = part.segment.trim()
    if (!piece) continue

    if (!part.isWordLike || !WORD_CHAR_PATTERN.test(piece)) {
      mergeNextIntoPrevious = false
      if (OPENING_STANDALONE_PUNCT.has(piece)) {
        pendingLeading += piece
      } else {
        const previous = tokens[tokens.length - 1]
        if (previous) {
          previous.trailingPunct = `${previous.trailingPunct ?? ''}${piece}`
        } else {
          pendingLeading += piece
        }
      }
      continue
    }

    if (
      (piece === 'っ' || piece === 'ッ' || piece === 'ー') &&
      tokens.length > 0 &&
      !pendingLeading
    ) {
      const previous = tokens[tokens.length - 1]
      if (previous && !previous.trailingPunct) {
        previous.text += piece
        mergeNextIntoPrevious = piece === 'っ' || piece === 'ッ'
        continue
      }
    }

    if (mergeNextIntoPrevious && tokens.length > 0 && !pendingLeading) {
      const previous = tokens[tokens.length - 1]
      if (previous && !previous.trailingPunct) {
        previous.text += piece
        mergeNextIntoPrevious = false
        continue
      }
    }
    mergeNextIntoPrevious = false

    const gloss = sentenceGlosses.get(piece) ?? storyGlosses.get(piece)
    const token: TargetWordToken = {
      index: tokens.length,
      text: piece,
    }
    if (pendingLeading) {
      token.leadingPunct = pendingLeading
      pendingLeading = ''
    }
    if (gloss) token.gloss = gloss
    tokens.push(token)
  }

  if (pendingLeading && tokens.length > 0) {
    const last = tokens[tokens.length - 1]
    if (last) last.trailingPunct = `${last.trailingPunct ?? ''}${pendingLeading}`
  }

  return tokens
}

/** Tokenize a target-language sentence into typing tokens with punctuation and glosses. */
export function tokenizeSentence(options: TokenizeSentenceOptions): TargetWordToken[] {
  const language = options.language.toLowerCase()
  const normalizedText = options.text
    .normalize('NFC')
    .replace(INTERNAL_CURLY_APOSTROPHE, "'")
    .replace(INTERNAL_SPLIT_PUNCT_PATTERN, '$1 ')
    .trim()

  if (!normalizedText) return []

  const sentenceGlosses = buildGlossLookup(options.sentenceVocab ?? [])
  const storyGlosses = buildGlossLookup(options.storyVocab ?? [])

  if (language === 'ja') {
    return tokenizeJapanese(normalizedText, sentenceGlosses, storyGlosses)
  }

  const rawChunks = normalizedText.split(/\s+/).filter(Boolean)
  const tokens: TargetWordToken[] = []
  let pendingLeading = ''

  for (const chunk of rawChunks) {
    if (!WORD_CHAR_PATTERN.test(chunk)) {
      const isOpening =
        OPENING_STANDALONE_PUNCT.has(chunk) ||
        ((chunk === '—' || chunk === '–') && tokens.length === 0)
      if (isOpening) {
        pendingLeading += formatStandaloneLeading(chunk)
      } else {
        const previous = tokens[tokens.length - 1]
        if (previous) {
          previous.trailingPunct = formatStandaloneTrailing(
            chunk,
            previous.trailingPunct ?? '',
          )
        } else {
          pendingLeading += formatStandaloneLeading(chunk)
        }
      }
      continue
    }

    let core = chunk
    let leadingPunct = pendingLeading
    pendingLeading = ''
    let trailingPunct = ''

    const leadingMatch = LEADING_PUNCT_PATTERN.exec(core)
    if (leadingMatch?.[1]) {
      leadingPunct += leadingMatch[1]
      core = core.slice(leadingMatch[1].length)
    }

    const trailingMatch = TRAILING_PUNCT_PATTERN.exec(core)
    if (trailingMatch?.[1]) {
      trailingPunct = trailingMatch[1]
      core = core.slice(0, core.length - trailingMatch[1].length)
    }

    if (language === 'ar') {
      core = core.replace(ARABIC_DIACRITICS_PATTERN, '')
    }

    if (!core) {
      pendingLeading = `${leadingPunct}${trailingPunct}`
      continue
    }

    const fullForm = core.toLowerCase()
    const { elisionPrefix, wordText } = splitElision(core, language)
    leadingPunct += elisionPrefix

    const wordKey = wordText.toLowerCase()
    const gloss =
      sentenceGlosses.get(fullForm) ??
      sentenceGlosses.get(wordKey) ??
      storyGlosses.get(fullForm) ??
      storyGlosses.get(wordKey)

    const token: TargetWordToken = {
      index: tokens.length,
      text: wordText,
    }
    if (leadingPunct) token.leadingPunct = leadingPunct
    if (trailingPunct) token.trailingPunct = trailingPunct
    if (gloss) token.gloss = gloss

    tokens.push(token)
  }

  if (pendingLeading && tokens.length > 0) {
    const last = tokens[tokens.length - 1]
    if (last) {
      last.trailingPunct = formatStandaloneTrailing(
        pendingLeading.trim(),
        last.trailingPunct ?? '',
      )
    }
  }

  return tokens
}
