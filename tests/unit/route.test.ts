import { describe, expect, it } from 'vitest'

import { formatPracticePath, readDirection } from '~/utils/practice/route'

describe('formatPracticePath', () => {
  it('links to the level when no story is given', () => {
    expect(formatPracticePath({ language: 'fr', level: 'A1' })).toBe('/practice/fr/a1')
  })

  it('keeps the story and the direction in the address', () => {
    const path = formatPracticePath({
      language: 'fr',
      level: 'A1',
      storyId: 'fr-story',
      direction: 'to-english',
    })
    const { searchParams } = new URL(path, 'https://app.test')
    expect(searchParams.get('story')).toBe('fr-story')
    expect(readDirection(searchParams.get('to') ?? undefined)).toBe('to-english')
  })
})
