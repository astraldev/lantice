import { describe, expect, it } from 'vitest'

import type { WordOutcome } from '#shared/types/word'
import { updateListing } from '~/practice/stores/records/practice-list'
import type { WordListing } from '~/practice/stores/records/practice-list'

/** Follow a word through `outcomes`, and return whether it is on the practice list after each. */
function follow(outcomes: WordOutcome[], isKnownAtStart: boolean) {
  let listing: WordListing | undefined
  let isKnown = isKnownAtStart
  return outcomes.map((outcome, index) => {
    listing =
      updateListing(listing, { outcome, isKnown, nowMs: index + 1, typingsToClear: 3 }) ??
      listing
    isKnown ||= outcome === 'typed'
    return listing !== undefined && listing.practicedAtMs === undefined
  })
}

describe('the practice list', () => {
  it('starts counting again when a listed word is missed', () => {
    const outcomes: WordOutcome[] = ['skipped', 'typed', 'typed', 'weak', 'typed', 'typed']
    expect(follow(outcomes, false).at(-1)).toBe(true)
  })

  it('forgets the first miss of a known word that is typed again', () => {
    expect(follow(['skipped', 'typed', 'skipped'], true)).toEqual([false, false, false])
  })
})
