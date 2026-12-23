import { describe, expect, it } from 'vitest'

import { listLookupCandidates, parseWiktionaryPage } from '../../server/utils/wiktionary'

const formOf =
  '<span class="form-of-definition use-with-mention">inflection of <span class="form-of-definition-link"><i lang="fr"><a href="/wiki/chercher#French" title="chercher">chercher</a></i></span></span>'

describe('parseWiktionaryPage', () => {
  it('returns plain text for the requested language only', () => {
    const payload = {
      fr: [
        {
          partOfSpeech: 'Adjective',
          language: 'French',
          definitions: [
            {
              definition:
                '<style>.x{color:red}</style> <a href="/wiki/firm">firm</a> &amp; solid',
            },
            { definition: '' },
          ],
        },
      ],
      it: [
        { partOfSpeech: 'Adjective', language: 'Italian', definitions: [{ definition: 'x' }] },
      ],
    }
    expect(parseWiktionaryPage(payload, { word: 'x', language: 'fr' }).entries).toEqual([
      { word: 'x', partOfSpeech: 'Adjective', definitions: ['firm & solid'] },
    ])
  })

  it('merges entries that share a part of speech', () => {
    const noun = {
      partOfSpeech: 'Noun',
      language: 'Japanese',
      definitions: [{ definition: 'a cat' }],
    }
    expect(
      parseWiktionaryPage({ ja: [noun, noun] }, { word: 'x', language: 'ja' }).entries,
    ).toEqual([{ word: 'x', partOfSpeech: 'Noun', definitions: ['a cat'] }])
  })

  it('finds Norwegian entries filed under other languages', () => {
    const payload = {
      other: [
        {
          partOfSpeech: 'Noun',
          language: 'Norwegian Bokmål',
          definitions: [{ definition: 'dog' }],
        },
      ],
    }
    expect(parseWiktionaryPage(payload, { word: 'x', language: 'no' }).entries).toHaveLength(1)
  })

  it('points inflected forms at their base form', () => {
    const payload = {
      fr: [
        { partOfSpeech: 'Verb', language: 'French', definitions: [{ definition: formOf }] },
      ],
    }
    expect(parseWiktionaryPage(payload, { word: 'x', language: 'fr' })).toEqual({
      entries: [],
      baseForm: 'chercher',
    })
  })

  it('handles missing pages', () => {
    expect(parseWiktionaryPage(null, { word: 'x', language: 'fr' })).toEqual({
      entries: [],
      baseForm: null,
    })
  })
})

describe('listLookupCandidates', () => {
  it('prefers lowercase, except for German nouns', () => {
    expect(listLookupCandidates('Le', 'fr')).toEqual(['le', 'Le'])
    expect(listLookupCandidates('Hund', 'de')).toEqual(['Hund', 'hund'])
  })

  it('removes Arabic vowel marks and the article, but not part of a short word', () => {
    expect(listLookupCandidates('الكِتَاب', 'ar')).toEqual(['كتاب', 'الكتاب'])
    expect(listLookupCandidates('الله', 'ar')).toEqual(['الله'])
  })
})
