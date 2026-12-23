import { describe, expect, it } from 'vitest'

import { SAMPLE_FRENCH_STORY } from '../../shared/data/sampleFrenchStory'
import { listTypedWordKeys } from '../../shared/utils/sessionProgress'

const { sentences } = SAMPLE_FRENCH_STORY

describe('listTypedWordKeys', () => {
  it('returns no keys at the start of a story', () => {
    expect(
      listTypedWordKeys(sentences, { sentenceIndex: 0, wordIndex: 0, skippedKeys: [] }),
    ).toEqual([])
  })

  it('covers earlier sentences and words, leaving out skipped words', () => {
    const keys = listTypedWordKeys(sentences, {
      sentenceIndex: 1,
      wordIndex: 2,
      skippedKeys: ['0:2', '1:0'],
    })
    expect(keys).toHaveLength(10)
    expect(keys).not.toContain('0:2')
    expect(keys).not.toContain('1:0')
    expect(keys?.at(-1)).toBe('1:1')
  })

  it('rejects a cursor outside the story', () => {
    expect(
      listTypedWordKeys(sentences, { sentenceIndex: 9, wordIndex: 0, skippedKeys: [] }),
    ).toBeNull()
    expect(
      listTypedWordKeys(sentences, { sentenceIndex: 0, wordIndex: 99, skippedKeys: [] }),
    ).toBeNull()
  })
})
