import { describe, expect, it } from 'vitest'
import { SentenceTokenizer } from '~~/shared/utils/tokenizer/sentence-tokenizer'

describe('SentenceTokenizer', () => {
  it('separates French elisions, guillemets, and dashes from the word to type', () => {
    const tokens = new SentenceTokenizer({ language: 'fr' }).tokenize(
      "« C'est l'odeur du matériau—des fleurs ! »",
      [{ surface: "l'odeur", translation: 'the smell' }],
    )

    expect(tokens).toEqual([
      { index: 0, text: 'est', leadingPunct: "« C'" },
      { index: 1, text: 'odeur', leadingPunct: "l'", gloss: 'the smell' },
      { index: 2, text: 'du' },
      { index: 3, text: 'matériau', trailingPunct: '—' },
      { index: 4, text: 'des' },
      { index: 5, text: 'fleurs', trailingPunct: ' ! »' },
    ])
  })

  it('keeps a small tsu inside its Japanese word', () => {
    const tokens = new SentenceTokenizer({ language: 'ja' }).tokenize('「高い椅子に座った。」')

    expect(tokens.map((token) => token.text)).toContain('座った')
    expect(tokens[0]?.leadingPunct).toBe('「')
    expect(tokens.at(-1)?.trailingPunct).toBe('。」')
  })

  it('keeps Nordic letters inside words', () => {
    const tokens = new SentenceTokenizer({ language: 'no' }).tokenize(
      '«Han kjøpte en veldig høy sykkel.»',
    )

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

  it('removes Arabic vowel marks, which keyboards do not type', () => {
    const tokens = new SentenceTokenizer({ language: 'ar' }).tokenize('ووسّع باب منزله.')

    expect(tokens).toEqual([
      { index: 0, text: 'ووسع' },
      { index: 1, text: 'باب' },
      { index: 2, text: 'منزله', trailingPunct: '.' },
    ])
  })

  it('separates words that only punctuation divides', () => {
    const arabic = new SentenceTokenizer({ language: 'ar' }).tokenize('قال:الرجال،هيا...اطبخي')
    const french = new SentenceTokenizer({ language: 'fr' }).tokenize('dit-il...puis')
    expect(arabic.map((token) => token.text)).toEqual(['قال', 'الرجال', 'هيا', 'اطبخي'])
    expect(french.map((token) => token.text)).toEqual(['dit-il', 'puis'])
  })

  it('keeps words whole that contain an apostrophe or a hyphen', () => {
    const tokenizer = new SentenceTokenizer({ language: 'fr' })
    const tokens = tokenizer.tokenize("Aujourd’hui, Va-t-il à l'est ?")
    expect(tokens.map((token) => token.text)).toEqual(["Aujourd'hui", 'Va-t-il', 'à', 'est'])
  })

  it('finds a meaning through the main word of a phrase, using its own language only', () => {
    const vocab = [{ surface: 'la casa', translation: 'the house' }]
    const spanish = new SentenceTokenizer({ language: 'es', vocab }).tokenize('Mi casa')
    const norwegian = new SentenceTokenizer({ language: 'no', vocab }).tokenize('Mi casa')
    expect(spanish[1]?.gloss).toBe('the house')
    expect(norwegian[1]?.gloss).toBeUndefined()
  })
})
