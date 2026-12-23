import { describe, expect, it } from 'vitest'

import { mergeSnapshots, parseSnapshot } from '../../app/utils/snapshot'
import type { ProfileSnapshot } from '../../app/utils/snapshot'
import {
  createKeyPair,
  deriveSharedKey,
  exportPublicKey,
  openText,
  sealText,
} from '../../app/utils/syncCipher'

function buildSnapshot(id: string, updatedAtMs: number, completed: boolean): ProfileSnapshot {
  return {
    account: {
      id,
      displayName: id,
      targetLanguage: 'fr',
      cefrLevel: 'A1',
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
    expect(() => parseSnapshot('{"account":{}}')).toThrow('Invalid key')
  })
})

describe('sync cipher', () => {
  it('opens on the paired device only', async () => {
    const [sender, receiver] = await Promise.all([createKeyPair(), createKeyPair()])
    const [senderKey, receiverKey] = await Promise.all([
      exportPublicKey(sender),
      exportPublicKey(receiver),
    ])
    const text = await sealText({
      text: 'été 猫',
      key: await deriveSharedKey({
        keyPair: sender,
        peerPublicKey: receiverKey,
        secret: 'qr',
      }),
    })
    const pair = { keyPair: receiver, peerPublicKey: senderKey }

    const key = await deriveSharedKey({ ...pair, secret: 'qr' })
    expect(await openText({ text, key })).toBe('été 猫')

    const wrongKey = await deriveSharedKey({ ...pair, secret: '' })
    await expect(openText({ text, key: wrongKey })).rejects.toBeInstanceOf(Error)
  })
})
