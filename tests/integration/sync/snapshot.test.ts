import { describe, expect, it } from 'vitest'

import { DEFAULT_NAME } from '~/utils/storage/profile/account-details'
import { mergeSnapshots } from '~/utils/storage/profile/merge-snapshots'
import { parseSnapshot } from '~/utils/storage/profile/profile-schema'
import type { ProfileSnapshot } from '~/utils/storage/profile/profile-schema'

function buildSnapshot(id: string, updatedAtMs: number, completed: boolean): ProfileSnapshot {
  return {
    account: {
      id,
      displayName: id,
      preferences: { strictAccents: false, showWordSlots: true, showTimer: true },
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
        weakCount: 0,
        typedCount: 0,
        updatedAtMs,
      },
    ],
  }
}

function withKnown(
  snapshot: ProfileSnapshot,
  knownWords: Record<string, number>,
): ProfileSnapshot {
  return { ...snapshot, account: { ...snapshot.account, knownWords } }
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

  it('joins the known words of both devices, without those from before a reset', () => {
    const own = withKnown(laptop, { 'fr:un': 2, 'fr:chat': 5 })
    const other = withKnown(phone, { 'fr:chat': 3, 'fr:noir': 6 })
    const joined = { 'fr:un': 2, 'fr:chat': 5, 'fr:noir': 6 }
    expect(mergeSnapshots(own, other).account.knownWords).toEqual(joined)
    expect(mergeSnapshots(other, own).account.knownWords).toEqual(joined)

    const reset = { ...own, account: { ...own.account, progressResetAtMs: 5 } }
    expect(mergeSnapshots(reset, other).account.knownWords).toEqual({ 'fr:noir': 6 })
  })

  it('finds the known words of a device whose version has no list of them', () => {
    const older = {
      ...phone,
      sessions: phone.sessions.map((item) => ({ ...item, typedWords: ['un'] })),
      skippedWords: phone.skippedWords.map((item) => ({ ...item, practicedAtMs: 4 })),
    }
    const merged = mergeSnapshots(withKnown(laptop, { 'fr:noir': 2 }), older)
    expect(merged.account.knownWords).toEqual({ 'fr:un': 5, 'fr:chat': 5, 'fr:noir': 2 })

    // An open page of that version adds words to its stories, also once there is a list.
    const mixed = mergeSnapshots(laptop, withKnown(older, { 'fr:noir': 2 }))
    expect(mixed.account.knownWords).toEqual({ 'fr:un': 5, 'fr:chat': 5, 'fr:noir': 2 })
  })

  it('keeps the two directions of a story apart', () => {
    const [session] = phone.sessions
    const flipped = {
      ...phone,
      sessions: session ? [{ ...session, direction: 'to-english' as const }] : [],
    }
    const merged = mergeSnapshots(laptop, flipped)
    expect(merged.sessions.map((item) => item.id)).toEqual(['laptop:story', 'laptop:story:en'])
  })

  it('takes the latest details, but never those of a profile that is still blank', () => {
    const blank = buildSnapshot(DEFAULT_NAME, 9, false)
    expect(mergeSnapshots(laptop, phone).account.displayName).toBe('phone')
    expect(mergeSnapshots(laptop, blank).account.displayName).toBe('laptop')
  })

  it('drops progress from before a reset on either device, and keeps the reset', () => {
    const reset = { ...laptop, account: { ...laptop.account, progressResetAtMs: 4 } }
    const merged = mergeSnapshots(phone, reset)
    expect(merged.account.progressResetAtMs).toBe(4)
    expect(merged.sessions.map((item) => item.updatedAtMs)).toEqual([5])
    expect(mergeSnapshots(reset, buildSnapshot('phone', 2, true)).sessions).toEqual([])
    expect(mergeSnapshots(reset, buildSnapshot('phone', 2, true)).skippedWords).toEqual([])
  })

  it('gives the same result when the same data arrives twice', () => {
    const once = mergeSnapshots(laptop, phone)
    expect(mergeSnapshots(once, phone)).toEqual(once)
  })
})

describe('parseSnapshot', () => {
  it('reads a profile with optional details', () => {
    // The schema library leaves out a key named after a property of every object.
    const knownWords = { 'es:constructor': 5 }
    const account = { ...phone.account, place: 'At home', ageRange: '25 to 34', knownWords }
    const detailed = { ...phone, account }
    expect(parseSnapshot(JSON.stringify(detailed))).toEqual(detailed)
  })

  it('keeps the timer on for a profile saved before it could be switched off', () => {
    const older = {
      ...phone.account,
      preferences: { strictAccents: false, showWordSlots: true },
    }
    const parsed = parseSnapshot(JSON.stringify({ ...phone, account: older }))
    expect(parsed.account.preferences.showTimer).toBe(true)
  })

  it('rejects text that is not a profile', () => {
    expect(() => parseSnapshot('{"account":{}}')).toThrow(/account|key/i)
  })
})
