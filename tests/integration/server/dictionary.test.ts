import { afterEach, describe, expect, it, vi } from 'vitest'
import { CachedDictionary } from '~~/server/providers/cached-dictionary'
import { FreeDictionary } from '~~/server/providers/free-dictionary'
import { listSpellings } from '~~/server/utils/dictionary/spelling'
import { WordLookup } from '~~/server/utils/dictionary/word-lookup'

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

describe('WordLookup', () => {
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
    expect(await new WordLookup(provider, 'fr').explain('Cherche')).toEqual([
      {
        word: 'chercher',
        partOfSpeech: 'verb',
        definitions: ['to look for'],
        sourceUrl: 'page:chercher',
      },
    ])
  })

  it('merges entries that share a part of speech', async () => {
    const noun = { partOfSpeech: 'noun', senses: [createSense('a cat')] }
    stubPages({ 猫: [noun, noun] })
    const result = await new WordLookup(provider, 'ja').explain('猫')
    expect(result).toEqual([
      { word: '猫', partOfSpeech: 'noun', definitions: ['a cat'], sourceUrl: 'page:猫' },
    ])
  })

  it('follows every base form, and keeps its meanings for the same part of speech', async () => {
    stubPages({
      suis: [
        {
          partOfSpeech: 'verb',
          senses: [
            createSense('first-person singular of être', ['form of']),
            createSense('first-person singular of suivre', ['form of']),
          ],
        },
      ],
      être: [
        { partOfSpeech: 'verb', senses: [createSense('to be')] },
        { partOfSpeech: 'noun', senses: [createSense('a being')] },
      ],
      suivre: [{ partOfSpeech: 'verb', senses: [createSense('to follow')] }],
    })
    const result = await new WordLookup(provider, 'fr').explain('suis')
    expect(result).toEqual([
      { word: 'être', partOfSpeech: 'verb', definitions: ['to be'], sourceUrl: 'page:être' },
      {
        word: 'suivre',
        partOfSpeech: 'verb',
        definitions: ['to follow'],
        sourceUrl: 'page:suivre',
      },
    ])
  })

  it('follows a base form that is itself inflected, and credits the page it ends on', async () => {
    stubPages({
      mangées: [
        {
          partOfSpeech: 'verb',
          senses: [createSense('feminine plural of mangé', ['form of'])],
        },
      ],
      mangé: [
        {
          partOfSpeech: 'verb',
          senses: [createSense('past participle of manger', ['form of'])],
        },
      ],
      manger: [{ partOfSpeech: 'verb', senses: [createSense('to eat')] }],
    })
    expect(await new WordLookup(provider, 'fr').explain('mangées')).toEqual([
      {
        word: 'manger',
        partOfSpeech: 'verb',
        definitions: ['to eat'],
        sourceUrl: 'page:manger',
      },
    ])
  })

  it('finds the verb in a word that has a pronoun attached', async () => {
    stubPages({
      contarle: [
        {
          partOfSpeech: 'verb',
          senses: [createSense('infinitive of contar combined with le', ['form of'])],
        },
      ],
      contar: [{ partOfSpeech: 'verb', senses: [createSense('to tell')] }],
    })
    const result = await new WordLookup(provider, 'es').explain('contarle')
    expect(result.map((entry) => entry.word)).toEqual(['contar'])
  })

  it('finds a Russian base form that is written with a stress mark', async () => {
    stubPages({
      собаку: [
        {
          partOfSpeech: 'noun',
          senses: [createSense('accusative singular of соба\u0301ка', ['form of'])],
        },
      ],
      собака: [{ partOfSpeech: 'noun', senses: [createSense('dog')] }],
    })
    const result = await new WordLookup(provider, 'ru').explain('собаку')
    expect(result.map((entry) => entry.word)).toEqual(['собака'])
  })

  it('stops when two words name each other as their base form', async () => {
    stubPages({
      a: [{ partOfSpeech: 'noun', senses: [createSense('plural of b', ['form of'])] }],
      b: [{ partOfSpeech: 'noun', senses: [createSense('plural of a', ['form of'])] }],
    })
    const result = await new WordLookup(provider, 'fr').explain('a')
    expect(result).toEqual([])
  })

  it('asks for Norwegian Bokmål and returns no entries for an unknown word', async () => {
    const fetchPage = stubPages({})
    expect(await new WordLookup(provider, 'no').explain('xyz')).toEqual([])
    expect(fetchPage.mock.calls[0]?.[0]).toBe('https://dictionary.test/entries/nb/xyz')
  })

  it('fails clearly when the service changes its answer', async () => {
    vi.stubGlobal('fetch', async () => Response.json({ results: [] }))
    await expect(new WordLookup(provider, 'fr').explain('chat')).rejects.toThrow(
      'changed shape',
    )
  })
})

describe('CachedDictionary', () => {
  it('asks once for a page, and asks again after a failure', async () => {
    const fetchPage = stubPages({
      chat: [{ partOfSpeech: 'noun', senses: [createSense('cat')] }],
    })
    fetchPage.mockRejectedValueOnce(new Error('offline'))
    const dictionary = new CachedDictionary(provider, { cachePages: 10, cacheSeconds: 60 })

    await expect(dictionary.find('chat', 'fr')).rejects.toThrow('offline')
    const page = await dictionary.find('chat', 'fr')
    expect(await dictionary.find('chat', 'fr')).toEqual(page)
    expect(fetchPage).toHaveBeenCalledTimes(2)
  })
})

describe('listSpellings', () => {
  it('writes a curly apostrophe the way dictionaries do', () => {
    expect(listSpellings('aujourd’hui', 'fr')).toEqual(["aujourd'hui"])
  })

  it('prefers lowercase, except for German nouns', () => {
    expect(listSpellings('Le', 'fr')).toEqual(['le', 'Le'])
    expect(listSpellings('Hund', 'de')).toEqual(['Hund', 'hund'])
  })

  it('removes Arabic vowel marks and the article, but not part of a short word', () => {
    expect(listSpellings('الكِتَاب', 'ar')).toEqual(['كتاب', 'الكتاب'])
    expect(listSpellings('الله', 'ar')).toEqual(['الله'])
  })
})
