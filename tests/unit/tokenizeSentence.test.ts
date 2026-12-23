import { describe, expect, it } from 'vitest'

import { doesCharMatch } from '../../shared/utils/diacritics'
import { tokenizeSentence } from '../../shared/utils/tokenizeSentence'

describe('tokenizeSentence', () => {
  it('splits French elisions, spaced guillemets, and unspaced em-dashes', () => {
    const tokens = tokenizeSentence({
      text: "« C'est l'odeur du matériau—des fleurs ! »",
      language: 'fr',
      sentenceVocab: [{ surface: "l'odeur", translation: 'the smell' }],
    })

    expect(tokens).toEqual([
      { index: 0, text: 'est', leadingPunct: "« C'" },
      { index: 1, text: 'odeur', leadingPunct: "l'", gloss: 'the smell' },
      { index: 2, text: 'du' },
      { index: 3, text: 'matériau', trailingPunct: '—' },
      { index: 4, text: 'des' },
      { index: 5, text: 'fleurs', trailingPunct: ' ! »' },
    ])
  })

  it('segments Japanese words and merges small tsu into natural typing tokens', () => {
    const tokens = tokenizeSentence({
      text: '「高い椅子に座った。」',
      language: 'ja',
    })

    expect(tokens.map((token) => token.text)).toContain('座った')
    expect(tokens[0]?.leadingPunct).toBe('「')
    expect(tokens.at(-1)?.trailingPunct).toBe('。」')
  })

  it('tokenizes Norwegian with Nordic letters and guillemets', () => {
    const tokens = tokenizeSentence({
      text: '«Han kjøpte en veldig høy sykkel.»',
      language: 'no',
    })

    expect(tokens.map((token) => token.text)).toEqual([
      'Han',
      'kjøpte',
      'en',
      'veldig',
      'høy',
      'sykkel',
    ])
    expect(tokens[0]?.leadingPunct).toBe('«')
    expect(tokens.at(-1)?.trailingPunct).toBe('.»')
  })

  it('strips Arabic combining tashkeel marks so keyboard typing does not stall', () => {
    const tokens = tokenizeSentence({
      text: 'ووسّع باب منزله.',
      language: 'ar',
    })

    expect(tokens).toEqual([
      { index: 0, text: 'ووسع' },
      { index: 1, text: 'باب' },
      { index: 2, text: 'منزله', trailingPunct: '.' },
    ])
  })

  it('matches Arabic alef variants leniently by default and strictly when enabled', () => {
    expect(doesCharMatch({ typed: 'ا', expected: 'إ' })).toBe(true)
    expect(doesCharMatch({ typed: 'ا', expected: 'أ' })).toBe(true)
    expect(doesCharMatch({ typed: 'ا', expected: 'إ', strictAccents: true })).toBe(false)
    expect(doesCharMatch({ typed: 'إ', expected: 'إ', strictAccents: true })).toBe(true)
  })
})
