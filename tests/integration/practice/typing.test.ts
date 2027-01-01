import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'

import type { PlayableSentence, TargetWordToken } from '#shared/types/corpus'
import { createBehaviorExtension } from '~/practice/extensions/behavior'
import type { SavedTyping } from '~/practice/extensions/practice-extension'
import { useBehaviorStore } from '~/practice/stores/session/behavior'
import { useTypingStore } from '~/practice/stores/typing'

type Word = Omit<TargetWordToken, 'index'>

const SUMMER: Word[] = [{ text: 'Un' }, { text: 'été', gloss: 'summer' }]
const YES: Word[] = [{ text: 'Oui' }]

/** Open sentences for typing, and collect the words typed without help. */
function openText(sentences: Word[][], saved?: SavedTyping) {
  const typing = useTypingStore('session')
  const known: string[] = []
  typing.open(
    {
      language: 'fr',
      read: { language: 'en', dir: 'ltr' },
      typed: { language: 'fr', dir: 'ltr' },
      sentences: sentences.map((words, index): PlayableSentence => {
        const tokens = words.map((word, position) => ({ index: position, ...word }))
        return { index, sourceText: '', targetText: '', tokens, practiceTokens: tokens }
      }),
    },
    {
      extensions: [
        createBehaviorExtension(),
        {
          onWord({ outcome, typed }) {
            if (outcome === 'typed') {
              known.push(typed)
            }
          },
        },
      ],
      saved,
    },
  )

  function type(text: string) {
    for (const char of text) {
      typing.typeChar(char)
    }
  }

  return { typing, known, behavior: useBehaviorStore(), type }
}

function readWords(typing: ReturnType<typeof useTypingStore>) {
  return typing.core.activeTokens.map((token) => token.text)
}

beforeEach(() => {
  setActivePinia(createPinia())
})

describe('a typed word', () => {
  it('counts as known without help, and is practiced again when mostly shown or skipped', () => {
    const { typing, known, type } = openText([SUMMER, YES])
    typing.peek()
    type('n ')
    typing.skip()
    typing.skip()
    type('oui')

    expect(known).toEqual(['Oui'])
    expect(typing.core.wordsToPractice.map((item) => item.word)).toEqual(['Un', 'été'])
  })

  it('counts as neither with a little help', () => {
    const { typing, known, type } = openText([SUMMER, YES])
    type('un ')
    typing.peek()
    type('te ')

    expect(known).toEqual(['Un'])
    expect(typing.core.wordsToPractice).toEqual([])
  })

  it('counts as skipped when all of its letters were shown', () => {
    const { typing, known, type } = openText([SUMMER, YES])
    typing.peek()
    typing.peek()
    type(' ')

    expect(known).toEqual([])
    expect(typing.core.skippedWords.map((item) => item.word)).toEqual(['Un'])
  })

  it('still counts as shown when the shown letter was deleted and typed', () => {
    const { typing, known, type } = openText([SUMMER])
    typing.peek()
    typing.backspace()
    type('un ')

    expect(known).toEqual([])
    expect(typing.core.wordsToPractice.map((item) => item.word)).toEqual(['Un'])
  })

  it('still counts as shown when the text was left and opened again', () => {
    const first = openText([SUMMER])
    first.typing.peek()
    const { typing, known, type } = openText([SUMMER], first.typing.save())
    type('un ')

    expect(known).toEqual([])
    expect(typing.core.wordsToPractice.map((item) => item.word)).toEqual(['Un'])
  })

  it('is not known when letters of its other wording were shown before the text was left', () => {
    const sentences = [
      [{ text: 'voiture', ext: { alternatives: [{ words: 'une auto', span: 1 }] } }],
      YES,
    ]
    const first = openText(sentences)
    first.type('une ')
    first.typing.peek()
    const { known, type } = openText(sentences, first.typing.save())
    type('voiture ')

    expect(known).not.toContain('voiture')
  })

  it('is practiced again when its first three letters were shown, but not its last two', () => {
    const { typing, known, type } = openText([[{ text: 'histoires' }, { text: 'manger' }]])
    typing.peek()
    typing.peek()
    typing.peek()
    type('toires mang')
    typing.peek()
    typing.peek()

    expect(typing.core.isCompleted).toBe(true)
    expect(known).toEqual([])
    expect(typing.core.wordsToPractice.map((item) => item.word)).toEqual(['histoires'])
  })

  it('counts as known in the wording that was typed, not in that of the story', () => {
    const { known, type } = openText([
      [{ text: 'voiture', ext: { alternatives: [{ words: 'auto', span: 1 }] } }],
      YES,
    ])
    type('auto ')

    expect(known).toEqual(['auto'])
  })

  it('takes a letter without its accent, also in Arabic', () => {
    const { typing, type } = openText([[{ text: 'ça' }, { text: 'إلى' }]])
    type('ca الى')

    expect(typing.core.isCompleted).toBe(true)
  })
})

describe('a finished sentence', () => {
  it('earns praise only when at least 60% of its words were typed', () => {
    const { typing, behavior, type } = openText([SUMMER, YES])
    typing.skip()
    type('ete ')
    expect(behavior.praisedSentence).toBeUndefined()

    typing.restart()
    type('un ete ')
    expect(behavior.praisedSentence).toEqual({ wordCount: 2, skippedCount: 0 })
  })
})

describe('a saved place', () => {
  it('is ignored when a new version of the story no longer has it', () => {
    const saved = { sentenceIndex: 9, wordIndex: 0, correctChars: 4 }
    const { typing, behavior } = openText([SUMMER], saved)

    expect(typing.core.sentenceIndex).toBe(0)
    expect(behavior.correctChars).toBe(0)
  })
})

describe('other correct wording', () => {
  const SEARCH: Word[] = [
    {
      text: 'He',
      leadingPunct: '"',
      ext: {
        alternatives: [
          { words: 'she was looking', span: 2 },
          { words: 'she was searching', span: 2 },
        ],
      },
    },
    { text: 'searched' },
    { text: 'for', trailingPunct: '.', ext: { alternatives: [{ words: 'around', span: 1 }] } },
  ]

  it('shows its later words only once the first one is typed, with the capital and quote', () => {
    const { typing, type } = openText([SEARCH, YES])
    type('she')
    expect(readWords(typing)).toEqual(['He', 'searched', 'for'])

    type(' ')
    expect(readWords(typing)).toEqual(['She', 'was', 'looking', 'for'])
    expect(typing.core.activeTokens[0]?.leadingPunct).toBe('"')
  })

  it('can turn to another one that starts the same way', () => {
    const { typing, type } = openText([SEARCH, YES])
    type('she was searching ')

    expect(readWords(typing)).toEqual(['She', 'was', 'searching', 'for'])
  })

  it('can turn to one that replaces more of the story', () => {
    const alternatives = [
      { words: 'will soon leave', span: 3 },
      { words: 'will leave', span: 2 },
    ]
    const { typing, type } = openText([
      [{ text: 'is', ext: { alternatives } }, { text: 'leaving' }, { text: 'soon' }],
      YES,
    ])
    type('will ')
    expect(readWords(typing)).toEqual(['will', 'leave', 'soon'])

    type('soon ')
    expect(readWords(typing)).toEqual(['will', 'soon', 'leave'])
  })

  it('keeps the small letter of a word that a name at the start is moved behind', () => {
    const alternatives = [{ words: 'replies Camille', span: 2 }]
    const { typing, type } = openText([
      [{ text: 'Camille', ext: { alternatives } }, { text: 'replies' }],
      YES,
    ])
    type('replies ')

    expect(readWords(typing)).toEqual(['replies', 'Camille'])
  })

  it('leads back to the word of the story when one of its own words is skipped', () => {
    const { typing, type } = openText([SEARCH, YES])
    type('she ')
    typing.skip()

    expect(typing.core.skippedWords.map((item) => item.word)).toEqual(['He'])
  })

  it('waits while a longer spelling still fits', () => {
    const alternatives = [{ words: 'friends', span: 1 }]
    const { typing, type } = openText([[{ text: 'friend', ext: { alternatives } }]])
    type('friend')
    expect(typing.core.isCompleted).toBe(false)

    type('s')
    expect(typing.core.isCompleted).toBe(true)
  })
})
