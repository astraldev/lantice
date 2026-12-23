import type { DictionaryEntry } from '#shared/types/dictionary'

/** Parsed Wiktionary definitions for one language on a page. */
export interface WiktionaryParse {
  /** Real definitions, leaving out bare references to another form. */
  entries: DictionaryEntry[]
  /** Base form named by an inflected entry, such as `chercher` for `cherche`. */
  baseForm: string | null
}

/** Page being read. */
export interface WiktionaryParseOptions {
  /** Title of the page. */
  word: string
  /** ISO 639-1 code of the language to keep. */
  language: string
}

const LANGUAGE_NAMES: Record<string, string[]> = {
  ar: ['Arabic'],
  de: ['German'],
  es: ['Spanish'],
  fr: ['French'],
  ja: ['Japanese'],
  no: ['Norwegian Bokmål', 'Norwegian', 'Norwegian Nynorsk'],
}

const MAX_DEFINITIONS = 4
const MIN_ARABIC_STEM_LENGTH = 3
const FORM_OF_PATTERN = /form-of-definition/
const BASE_FORM_PATTERN = /form-of-definition-link[\s\S]*?href="\/wiki\/([^"#?]+)/
const ARABIC_MARKS_PATTERN = /[\u064B-\u0652\u0670\u0640]/gu
const NAMED_ENTITIES: Record<string, string> = {
  amp: '&',
  gt: '>',
  lt: '<',
  nbsp: ' ',
  quot: '"',
}

/** List spellings to try for a word as it appears in a story, most likely first. */
export function listLookupCandidates(word: string, language: string): string[] {
  const base = word.normalize('NFC').trim()
  const lower = base.toLocaleLowerCase(language)

  // German capitalizes nouns. Elsewhere a capital usually only marks the start of a sentence.
  if (language === 'de') return listUnique([base, lower])
  if (language !== 'ar') return listUnique([lower, base])

  const bare = base.replace(ARABIC_MARKS_PATTERN, '')
  const withoutArticle = bare.replace(/^ال/u, '')
  const hasArticle = withoutArticle !== bare && withoutArticle.length >= MIN_ARABIC_STEM_LENGTH
  return listUnique(hasArticle ? [withoutArticle, bare] : [bare])
}

/** Read one language's definitions from a Wiktionary `page/definition` response. */
export function parseWiktionaryPage(
  payload: unknown,
  options: WiktionaryParseOptions,
): WiktionaryParse {
  const { word, language } = options
  const names = LANGUAGE_NAMES[language] ?? []
  const entries: DictionaryEntry[] = []
  let baseForm: string | null = null

  for (const section of listSections(payload)) {
    if (!names.includes(readString(section, 'language'))) continue

    const definitions: string[] = []
    for (const item of readArray(section, 'definitions')) {
      const html = readString(item, 'definition')
      if (FORM_OF_PATTERN.test(html)) {
        baseForm ??= readBaseForm(html)
        continue
      }
      const text = stripHtml(html)
      if (text) definitions.push(text)
    }

    if (definitions.length === 0) continue
    const partOfSpeech = readString(section, 'partOfSpeech')
    const existing = entries.find((entry) => entry.partOfSpeech === partOfSpeech)
    const merged = listUnique([...(existing?.definitions ?? []), ...definitions])
    if (existing) existing.definitions = merged.slice(0, MAX_DEFINITIONS)
    else entries.push({ word, partOfSpeech, definitions: merged.slice(0, MAX_DEFINITIONS) })
  }

  return { entries, baseForm }
}

function listUnique(values: string[]): string[] {
  return [...new Set(values)].filter(Boolean)
}

function readBaseForm(html: string): string | null {
  const encoded = BASE_FORM_PATTERN.exec(html)?.[1]
  if (!encoded) return null
  try {
    return decodeURIComponent(encoded).replaceAll('_', ' ')
  } catch {
    return null
  }
}

function stripHtml(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/g, '')
    .replace(/<[^>]*>/g, '')
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&([a-z]+);/g, (match, name: string) => NAMED_ENTITIES[name] ?? match)
    .replace(/\s+/g, ' ')
    .trim()
}

function listSections(payload: unknown): unknown[] {
  if (typeof payload !== 'object' || payload === null) return []
  return Object.values(payload).flatMap((value: unknown) =>
    Array.isArray(value) ? value : [],
  )
}

function readField(source: unknown, key: string): unknown {
  if (typeof source !== 'object' || source === null) return undefined
  return Object.entries(source).find(([name]) => name === key)?.[1]
}

function readString(source: unknown, key: string): string {
  const value = readField(source, key)
  return typeof value === 'string' ? value : ''
}

function readArray(source: unknown, key: string): unknown[] {
  const value = readField(source, key)
  return Array.isArray(value) ? value : []
}
