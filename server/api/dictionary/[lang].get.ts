import { hoursToSeconds } from 'date-fns'
import { FetchError } from 'ofetch'
import { listLookupCandidates, parseWiktionaryPage } from '~~/server/utils/wiktionary'

import { SUPPORTED_LANGUAGES } from '#shared/data/languages'
import type { DictionaryResult } from '#shared/types/dictionary'

const API_URL = 'https://en.wiktionary.org/api/rest_v1/page/definition'
const PAGE_URL = 'https://en.wiktionary.org/wiki'
const MAX_WORD_LENGTH = 60
const TIMEOUT_MS = 8000
const CACHE_HOURS = 24 * 7

async function fetchPage(word: string): Promise<unknown> {
  try {
    return await $fetch<unknown>(`${API_URL}/${encodeURIComponent(word)}`, {
      timeout: TIMEOUT_MS,
      retryStatusCodes: [502, 503, 504],
      headers: { 'User-Agent': 'dictionary-lookup/1.0' },
    })
  } catch (error) {
    if (error instanceof FetchError && error.statusCode === 404) return null
    throw createError({ statusCode: 502, statusMessage: 'Dictionary unavailable' })
  }
}

async function readEntries(word: string, language: string) {
  return parseWiktionaryPage(await fetchPage(word), { word, language })
}

async function lookUp(word: string, language: string): Promise<DictionaryResult> {
  for (const candidate of listLookupCandidates(word, language)) {
    const page = await readEntries(candidate, language)
    const base =
      page.baseForm && page.baseForm !== candidate
        ? await readEntries(page.baseForm, language)
        : null
    const entries = [...(base?.entries ?? []), ...page.entries]
    if (entries.length > 0) return buildResult(candidate, entries)
  }
  return buildResult(word, [])
}

function buildResult(word: string, entries: DictionaryResult['entries']): DictionaryResult {
  return { word, entries, sourceUrl: `${PAGE_URL}/${encodeURIComponent(word)}` }
}

const lookUpCached = defineCachedFunction(lookUp, {
  name: 'dictionary',
  maxAge: hoursToSeconds(CACHE_HOURS),
  getKey: (word: string, language: string) => `${language}:${encodeURIComponent(word)}`,
})

export default defineEventHandler(async (event) => {
  const language = getRouterParam(event, 'lang') ?? ''
  const rawWord = getQuery(event).word
  const word = typeof rawWord === 'string' ? rawWord.trim() : ''

  if (!SUPPORTED_LANGUAGES.some((entry) => entry.code === language)) {
    throw createError({ statusCode: 404, statusMessage: 'Language not available' })
  }
  if (!word || word.length > MAX_WORD_LENGTH) {
    throw createError({ statusCode: 400, statusMessage: 'Enter one word' })
  }
  return lookUpCached(word, language)
})
