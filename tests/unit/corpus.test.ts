import { describe, expect, it } from 'vitest'
import { buildManifest } from '~~/scripts/corpus/build-manifest'
import { parseGlobalStorybookPair } from '~~/scripts/corpus/global-storybooks'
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

describe('story import', () => {
  it('keeps MeloLingua stories in supported languages, with word meanings', () => {
    const italianStory = { ...rawStory, id: 'it-story', language: { code: 'it' } }
    const stories = parseMeloLinguaStories([rawStory, italianStory])
    expect(stories.map((story) => story.id)).toEqual(['fr-test-story'])
    expect(stories[0]?.source.license).toBe('CC-BY-NC-4.0')
    expect(stories[0]?.sentences[0]?.tokens[2]?.gloss).toBe('morning')
  })

  it('rejects stories without an open license', () => {
    const closedStory = { ...rawStory, license: 'All Rights Reserved' }
    expect(() => parseMeloLinguaStories([closedStory])).toThrow(/unsupported license/i)
  })

  it('pairs Global Storybooks pages and counts them in the manifest', () => {
    const story = parseGlobalStorybookPair({
      storyNumber: '0001',
      language: 'ar',
      folderUrl: 'https://github.com/global-asp/global-asp/tree/master/ar',
      targetMarkdown:
        '# الرجل الطويل\n##\nكان معوله قصيرا جدا\n##\nووسّع باب منزله\n##\n* License: [CC-BY]',
      englishMarkdown:
        '# A very tall man\n##\nHis hoe was too short.\n##\nHe widened his doorway.\n##\n* License: [CC-BY]',
    })
    expect(story).toMatchObject({
      id: 'ar-gasp-0001-a-very-tall-man',
      dir: 'rtl',
      level: 'A0',
      title: 'الرجل الطويل',
      source: { license: 'CC-BY-4.0' },
    })
    expect(story?.sentences).toHaveLength(2)

    expect(buildManifest(story ? [story] : []).languages).toEqual([
      { code: 'ar', storyCount: 1, levels: [{ level: 'A0', storyCount: 1 }] },
    ])
  })
})
