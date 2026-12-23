import { describe, expect, it } from 'vitest'

import { mergeSnapshots, parseSnapshot } from '~/utils/storage/snapshot'
import type { ProfileSnapshot } from '~/utils/storage/snapshot'

function buildSnapshot(id: string, updatedAtMs: number, completed: boolean): ProfileSnapshot {
  return {
    account: {
      id,
      displayName: id,
      preferences: { strictAccents: false, showWordSlots: true },
      createdAtMs: 1,
      updatedAtMs,
    },
    sessions: [
      {
        id: `${id}:story`,
        accountId: id,
        storyId: 'story',
        storyTitle: 'Story',
        language: 'fr',
        level: 'A1',
        sentenceIndex: updatedAtMs,
        sentenceCount: 9,
        wordIndex: 0,
        activeDurationMs: 10,
        completed,
        updatedAtMs,
      },
    ],
    skippedWords: [
      {
        id: `${id}:fr:chat`,
        accountId: id,
        language: 'fr',
        word: 'chat',
        gloss: '',
        sourceSentence: 'A cat.',
        skipCount: updatedAtMs,
        updatedAtMs,
      },
    ],
  }
}

const phone = buildSnapshot('phone', 5, false)
const laptop = buildSnapshot('laptop', 3, true)

describe('mergeSnapshots', () => {
  it('adopts the incoming profile on an empty device', () => {
    expect(mergeSnapshots(null, phone)).toBe(phone)
  })

  it('keeps later progress, remembers finished stories, and files all under the local profile', () => {
    const merged = mergeSnapshots(laptop, phone)
    expect(merged.account.id).toBe('laptop')
    expect(merged.sessions).toHaveLength(1)
    expect(merged.sessions[0]).toMatchObject({
      id: 'laptop:story',
      accountId: 'laptop',
      sentenceIndex: 5,
      finishedOnce: true,
    })
    expect(merged.skippedWords).toHaveLength(1)
    expect(merged.skippedWords[0]).toMatchObject({ id: 'laptop:fr:chat', skipCount: 5 })
  })

  it('gives the same result when the same data arrives twice', () => {
    const once = mergeSnapshots(laptop, phone)
    expect(mergeSnapshots(once, phone)).toEqual(once)
  })
})

describe('parseSnapshot', () => {
  it('reads its own output and rejects anything else', () => {
    expect(parseSnapshot(JSON.stringify(phone))).toEqual(phone)
    const detailed = {
      ...phone,
      account: { ...phone.account, place: 'At home', ageRange: '25 to 34' },
    }
    expect(parseSnapshot(JSON.stringify(detailed))).toEqual(detailed)
    expect(() => parseSnapshot('{"account":{}}')).toThrow('Invalid key')
  })
})
