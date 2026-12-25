import { describe, expect, it } from 'vitest'
import type { AlignedSentence } from '~~/shared/types/corpus'

import { useTranslationSession } from '~/composables/useTranslationSession'
import type { TranslationSession } from '~/composables/useTranslationSession'
import { deservesConfetti } from '~/utils/practice/metrics'
import type { TypedShare } from '~/utils/practice/metrics'

const sentences: AlignedSentence[] = [
  {
    index: 0,
    sourceText: 'The summer.',
    targetText: 'Un été.',
    tokens: [
      { index: 0, text: 'Un' },
      { index: 1, text: 'été', gloss: 'summer' },
    ],
  },
  { index: 1, sourceText: 'Yes.', targetText: 'Oui.', tokens: [{ index: 0, text: 'Oui' }] },
]

function typeText(session: TranslationSession, text: string) {
  for (const char of text) {
    session.typeChar(char)
  }
}

describe('useTranslationSession', () => {
  it('moves word by word and finishes on the last letter', () => {
    const session = useTranslationSession({ sentences })
    typeText(session, 'un ete ')
    expect(session).toMatchObject({ sentenceIndex: 1, wordIndex: 0, isCompleted: false })
    typeText(session, 'oui')
    expect(session).toMatchObject({ isCompleted: true, correctChars: 8, totalTypedChars: 8 })
  })

  it('stays in place after a typo and counts it', () => {
    const session = useTranslationSession({ sentences, strictAccents: true })
    typeText(session, 'un e')
    expect(session).toMatchObject({ currentInput: '', hasTypoFlash: true, correctChars: 2 })
    expect(session.totalTypedChars).toBe(3)
  })

  it('takes nothing after a wrong letter until it is deleted', () => {
    const session = useTranslationSession({ sentences })
    typeText(session, 'umn ')
    expect(session).toMatchObject({ currentInput: 'U', wrongLetter: 'm', totalTypedChars: 2 })
    session.backspace()
    typeText(session, 'n')
    expect(session).toMatchObject({ currentInput: 'Un', wrongLetter: '', correctChars: 2 })
  })

  it('lists skipped words with their meaning', () => {
    const session = useTranslationSession({ sentences })
    typeText(session, 'un ')
    session.skip()
    expect(session.skippedWords).toEqual([
      { key: '0:1', word: 'été', gloss: 'summer', sentence: sentences[0] },
    ])
  })

  it('reports the words typed in full, and not the skipped ones', () => {
    const typed: string[] = []
    const session = useTranslationSession({
      sentences,
      onWordTyped: (word) => typed.push(word),
    })
    typeText(session, 'un ')
    session.skip()
    session.skip()
    typeText(session, 'oui')
    expect(typed).toEqual(['Un', 'Oui'])
  })

  it('counts the missing letters of a skipped word against accuracy', () => {
    const session = useTranslationSession({ sentences })
    typeText(session, 'un e')
    session.skip()
    expect(session).toMatchObject({ correctChars: 3, totalTypedChars: 5 })
  })

  it('moves on from a skipped word, but keeps the last one on show until a space', () => {
    const session = useTranslationSession({ sentences })
    session.skip()
    expect(session).toMatchObject({ wordIndex: 1, isRevealed: false, totalTypedChars: 2 })
    session.skip()
    typeText(session, 'ete')
    session.peek()
    expect(session).toMatchObject({ sentenceIndex: 0, currentInput: '', isRevealed: true })
    typeText(session, ' ')
    expect(session).toMatchObject({ sentenceIndex: 1, isRevealed: false })
  })

  it('tells how many words of a finished sentence were skipped', () => {
    const shares: TypedShare[] = []
    const session = useTranslationSession({
      sentences,
      onSentenceFinished: (share) => shares.push(share),
    })
    session.skip()
    typeText(session, 'ete ')
    expect(shares).toEqual([{ wordCount: 2, skippedCount: 1 }])
    expect(shares.map(deservesConfetti)).toEqual([false])
    expect(deservesConfetti({ wordCount: 5, skippedCount: 2 })).toBe(true)
  })

  it('moves on without a space when asked to, and ignores a space typed anyway', () => {
    const session = useTranslationSession({ sentences, autoAdvance: true })
    typeText(session, 'un ete')
    expect(session).toMatchObject({ sentenceIndex: 1, correctChars: 5, totalTypedChars: 5 })
  })

  it('returns to a saved place, and to the start when the place no longer exists', () => {
    const session = useTranslationSession({ sentences })
    expect(session.restore({ sentenceIndex: 1, wordIndex: 0, skippedKeys: ['0:1'] })).toBe(
      true,
    )
    expect(session).toMatchObject({ sentenceIndex: 1, skippedKeys: ['0:1'] })
    expect(session.restore({ sentenceIndex: 9, wordIndex: 0 })).toBe(false)
    expect(session).toMatchObject({ sentenceIndex: 0, skippedKeys: [] })
  })

  it('accepts an alternative, adds its second word once the first is typed, and skips that word by its own key', () => {
    const session = useTranslationSession({
      sentences: [
        {
          index: 0,
          sourceText: 'Un été.',
          targetText: 'One summer.',
          tokens: [
            { index: 0, text: 'One', ext: { alternatives: [{ words: 'a hot', span: 1 }] } },
            { index: 1, text: 'summer' },
          ],
        },
      ],
    })
    typeText(session, 'a')
    expect(session.activeTokens.map((token) => token.text)).toEqual(['One', 'summer'])
    typeText(session, ' ')
    expect(session.activeTokens.map((token) => token.text)).toEqual(['A', 'hot', 'summer'])
    expect(session).toMatchObject({ wordIndex: 1, resumeWordIndex: 0 })
    session.skip()
    expect(session).toMatchObject({ wordIndex: 2, resumeWordIndex: 1 })
    expect(session.skippedKeys).toEqual(['0:0.1'])
    expect(session.skippedWords.map((skipped) => skipped.word)).toEqual(['One'])
    typeText(session, 'summer')
    expect(session.isCompleted).toBe(true)
  })

  it.each([false, true])('waits while a longer spelling still fits', (autoAdvance) => {
    const session = useTranslationSession({
      autoAdvance,
      sentences: [
        {
          index: 0,
          sourceText: 'Ami.',
          targetText: 'Friend.',
          tokens: [
            {
              index: 0,
              text: 'friend',
              ext: { alternatives: [{ words: 'friends', span: 1 }] },
            },
          ],
        },
      ],
    })
    typeText(session, 'friend')
    expect(session.isCompleted).toBe(false)
    typeText(session, 's')
    expect(session.isCompleted).toBe(true)
  })
})
