import { describe, expect, it } from 'vitest'

import { findPartStarts } from '~/utils/practice/story-parts'

function sentencesOf(...wordCounts: number[]) {
  return wordCounts.map((count) => ({ tokens: Array.from({ length: count }) }))
}

describe('findPartStarts', () => {
  it('keeps a story that fits in one part whole', () => {
    expect(findPartStarts(sentencesOf(30, 40, 50), 120)).toEqual([])
  })

  it('splits a long story into parts of about the same length, at sentence ends', () => {
    expect(findPartStarts(sentencesOf(50, 50, 50, 20), 120)).toEqual([2])
    expect(findPartStarts(sentencesOf(40, 40, 40, 40, 40, 40), 120)).toEqual([3])
  })
})
