import { describe, expect, it } from 'vitest'

import { StoryParts } from '~/utils/practice/story-parts'

/** Sentences with these word counts. */
function sentencesOf(...wordCounts: number[]) {
  return wordCounts.map((count) => ({ tokens: Array.from({ length: count }) }))
}

describe('StoryParts', () => {
  it('keeps a story that fits in one part', () => {
    const parts = StoryParts.of(sentencesOf(30, 40, 50), { maxWords: 120 })

    expect(parts.count).toBe(1)
    expect(parts.at(0)).toEqual({ start: 0, end: 3 })
  })

  it('splits a long story into parts of about the same length, at sentence ends', () => {
    const parts = StoryParts.of(sentencesOf(40, 40, 40, 40, 40, 40), { maxWords: 120 })

    expect(parts.count).toBe(2)
    expect(parts.at(0)).toEqual({ start: 0, end: 3 })
    expect(parts.at(1)).toEqual({ start: 3, end: 6 })
  })

  it('never leaves a short last part', () => {
    const parts = StoryParts.of(sentencesOf(50, 50, 50, 20), { maxWords: 120 })

    expect(parts.count).toBe(2)
    expect(parts.at(0)).toEqual({ start: 0, end: 2 })
    expect(parts.at(1)).toEqual({ start: 2, end: 4 })
  })

  it('finds the part of a sentence and whether a part starts there', () => {
    const parts = StoryParts.of(sentencesOf(40, 40, 40, 40, 40, 40), { maxWords: 120 })

    expect(parts.indexOf(4)).toBe(1)
    expect(parts.startsPart(3)).toBe(true)
    expect(parts.startsPart(0)).toBe(false)
    expect(parts.startsPart(4)).toBe(false)
  })
})
