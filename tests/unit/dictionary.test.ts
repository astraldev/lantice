import { afterEach, describe, expect, it, vi } from 'vitest'
import { FreeDictionary } from '~~/server/providers/free-dictionary'
import { listSpellings, lookUpWord } from '~~/server/utils/look-up-word'

const provider = new FreeDictionary({
  apiUrl: 'https://dictionary.test',
  timeoutMs: 1000,
  maxDefinitions: 4,
})

function createSense(definition: string, tags: string[] = []) {
  return { definition, tags, subsenses: [] }
}

/** Answer requests by the word at the end of the address. */
function stubPages(pages: Record<string, { partOfSpeech: string; senses: unknown[] }[]>) {
  const fetchPage = vi.fn<(url: string) => Promise<Response>>(async (url) => {
    const word = decodeURIComponent(url.split('/').at(-1) ?? '')
    return Response.json({ entries: pages[word] ?? [], source: { url: `page:${word}` } })
  })
  vi.stubGlobal('fetch', fetchPage)
  return fetchPage
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('lookUpWord', () => {
  it('explains an inflected word through its base form', async () => {
    stubPages({
      cherche: [
        {
          partOfSpeech: 'verb',
          senses: [createSense('inflection of chercher:', ['form of'])],
        },
      ],
      chercher: [{ partOfSpeech: 'verb', senses: [createSense('to look for')] }],
    })
    expect(await lookUpWord({ provider, word: 'Cherche', language: 'fr' })).toEqual({
      word: 'cherche',
      entries: [{ word: 'chercher', partOfSpeech: 'verb', definitions: ['to look for'] }],
      sourceUrl: 'page:cherche',
    })
  })

  it('merges entries that share a part of speech', async () => {
    const noun = { partOfSpeech: 'noun', senses: [createSense('a cat')] }
    stubPages({ 猫: [noun, noun] })
    const result = await lookUpWord({ provider, word: '猫', language: 'ja' })
    expect(result.entries).toEqual([
      { word: '猫', partOfSpeech: 'noun', definitions: ['a cat'] },
    ])
  })

  it('asks for Norwegian Bokmål and returns no entries for an unknown word', async () => {
    const fetchPage = stubPages({})
    expect((await lookUpWord({ provider, word: 'xyz', language: 'no' })).entries).toEqual([])
    expect(fetchPage.mock.calls[0]?.[0]).toBe('https://dictionary.test/entries/nb/xyz')
  })

  it('fails clearly when the service changes its answer', async () => {
    vi.stubGlobal('fetch', async () => Response.json({ results: [] }))
    await expect(lookUpWord({ provider, word: 'chat', language: 'fr' })).rejects.toThrow(
      'changed shape',
    )
  })
})

describe('listSpellings', () => {
  it('prefers lowercase, except for German nouns', () => {
    expect(listSpellings('Le', 'fr')).toEqual(['le', 'Le'])
    expect(listSpellings('Hund', 'de')).toEqual(['Hund', 'hund'])
  })

  it('removes Arabic vowel marks and the article, but not part of a short word', () => {
    expect(listSpellings('الكِتَاب', 'ar')).toEqual(['كتاب', 'الكتاب'])
    expect(listSpellings('الله', 'ar')).toEqual(['الله'])
  })
})
