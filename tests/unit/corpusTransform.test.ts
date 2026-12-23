import { describe, expect, it } from 'vitest'

import {
  buildCorpusArtifacts,
  parseMeloLinguaStories,
} from '../../shared/utils/corpusTransform'
import { parseGlobalStorybookPair } from '../../shared/utils/globalStorybooksTransform'

describe('corpus transforms', () => {
  it('filters MeloLingua stories to the six supported languages and validates licenses', () => {
    const rawDataset = [
      {
        id: 'fr-test-story',
        title: 'Le matin',
        subtitle: null,
        language: { code: 'fr', name: 'French', script: 'Latin' },
        cefr_level: 'A1',
        canonical_url: 'https://melolingua.com/learn-french/a1-stories/le-matin',
        summary: 'A quiet morning walk.',
        reading_minutes: 1,
        sentences: [
          {
            id: 's1',
            text: "C'est un matin calme.",
            translation: 'It is a quiet morning.',
          },
        ],
        vocabulary: [
          {
            surface: 'matin',
            lemma: 'matin',
            translation: 'morning',
            sentence_id: 's1',
          },
        ],
        license: 'CC BY-NC 4.0',
      },
      {
        id: 'it-excluded-story',
        title: 'Al mercato',
        subtitle: null,
        language: { code: 'it', name: 'Italian', script: 'Latin' },
        cefr_level: 'A1',
        sentences: [
          {
            id: 's1',
            text: 'Ciao mondo.',
            translation: 'Hello world.',
          },
        ],
        license: 'CC BY-NC 4.0',
      },
    ]

    const stories = parseMeloLinguaStories(rawDataset)
    expect(stories).toHaveLength(1)
    expect(stories[0]?.id).toBe('fr-test-story')
    expect(stories[0]?.source.license).toBe('CC-BY-NC-4.0')
    expect(stories[0]?.sentences[0]?.tokens[2]?.gloss).toBe('morning')
  })

  it('rejects stories with non-open licenses', () => {
    const rawDataset = [
      {
        id: 'fr-closed-story',
        title: 'Test',
        language: { code: 'fr', name: 'French' },
        cefr_level: 'A1',
        sentences: [{ id: 's1', text: 'Bonjour.', translation: 'Hello.' }],
        license: 'All Rights Reserved',
      },
    ]

    expect(() => parseMeloLinguaStories(rawDataset)).toThrow(/unsupported license/i)
  })

  it('aligns Global Storybooks pairs and organizes manifest and level indexes', () => {
    const arabicStory = parseGlobalStorybookPair({
      storyNumber: '0001',
      language: 'ar',
      sourceDirCode: 'ar',
      targetMarkdown: [
        '# الرجل الطويل',
        '##',
        'كان معوله قصيرا جدا',
        '##',
        'ووسّع باب منزله',
        '##',
        '* License: [CC-BY]',
        '* Language: ar',
      ].join('\n\n'),
      englishMarkdown: [
        '# A very tall man',
        '##',
        'His hoe was too short.',
        '##',
        'He widened his doorway.',
        '##',
        '* License: [CC-BY]',
        '* Language: en',
      ].join('\n\n'),
    })

    expect(arabicStory).not.toBeNull()
    expect(arabicStory?.dir).toBe('rtl')
    expect(arabicStory?.level).toBe('A1')
    expect(arabicStory?.source.license).toBe('CC-BY-4.0')
    expect(arabicStory?.sentences).toHaveLength(2)

    const artifacts = buildCorpusArtifacts({
      stories: arabicStory ? [arabicStory] : [],
      generatedAt: '2026-12-23T00:00:00.000Z',
    })

    expect(artifacts.manifest.totalStories).toBe(1)
    expect(artifacts.manifest.languages[0]?.code).toBe('ar')
    expect(artifacts.manifest.languages[0]?.dir).toBe('rtl')
    expect(artifacts.levelIndexes['ar/a1/index.json']?.storyCount).toBe(1)
    expect(artifacts.stories[`ar/a1/${arabicStory?.id}.json`]?.title).toBe('الرجل الطويل')
  })
})
