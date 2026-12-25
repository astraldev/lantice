import { describe, expect, it } from 'vitest'

import { MeloLingua } from '#scripts/corpus/sources/melo-lingua.ts'

const rawStory = {
  id: 'fr-test-story',
  title: 'Le matin',
  subtitle: null,
  language: { code: 'fr' },
  cefr_level: 'A1',
  sentences: [
    { id: 's1', text: "C'est un matin calme.", translation: 'It is a quiet morning.' },
  ],
  vocabulary: [{ surface: 'matin', translation: 'morning', sentence_id: 's1' }],
  license: 'CC BY-NC 4.0',
}

const source = new MeloLingua({
  dataset: 'Test stories',
  attributionUrl: 'https://example.com/stories',
  downloadUrl: 'https://example.com/stories.json',
})

describe('MeloLingua', () => {
  it('attaches word meanings and a standard license name', () => {
    const [story] = source.parse([rawStory])
    expect(story?.source.license).toBe('CC-BY-NC-4.0')
    expect(story?.sentences[0]?.tokens[2]).toMatchObject({ text: 'matin', gloss: 'morning' })
  })

  it('leaves out languages the app does not offer', () => {
    const italianStory = { ...rawStory, id: 'it-story', language: { code: 'it' } }
    expect(source.parse([italianStory])).toEqual([])
  })

  it('rejects a story without an open license', () => {
    const closedStory = { ...rawStory, license: 'All Rights Reserved' }
    expect(() => source.parse([closedStory])).toThrow(/unsupported license/i)
  })
})
