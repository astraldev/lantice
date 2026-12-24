import { describe, expect, it } from 'vitest'
import { parseMeloLinguaStories } from '~~/scripts/corpus/melo-lingua'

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

describe('parseMeloLinguaStories', () => {
  it('attaches word meanings and a standard license name', () => {
    const [story] = parseMeloLinguaStories([rawStory])
    expect(story?.source.license).toBe('CC-BY-NC-4.0')
    expect(story?.sentences[0]?.tokens[2]).toMatchObject({ text: 'matin', gloss: 'morning' })
  })

  it('leaves out languages the app does not offer', () => {
    const italianStory = { ...rawStory, id: 'it-story', language: { code: 'it' } }
    expect(parseMeloLinguaStories([italianStory])).toEqual([])
  })

  it('rejects a story without an open license', () => {
    const closedStory = { ...rawStory, license: 'All Rights Reserved' }
    expect(() => parseMeloLinguaStories([closedStory])).toThrow(/unsupported license/i)
  })
})
