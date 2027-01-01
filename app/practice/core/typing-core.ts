import { union } from 'es-toolkit'

import type { AlignedSentence, PlayableSentence } from '#shared/types/corpus'
import type { TextWord, WordOutcome } from '#shared/types/word'
import { formatWordKey } from '#shared/utils/word-key'
import { AnswerRoute } from '~/practice/core/answer-route'
import type { AnswerReading, RouteWord } from '~/practice/core/answer-route'
import { judgeTyping, listTextWords } from '~/practice/core/text-words'

type TypedSentence = AlignedSentence & Pick<PlayableSentence, 'gap'>

/** Letters of the word being typed. */
interface WordLetters {
  /** Correct letters so far. */
  typed: string
  /** The wrong letter after them. It blocks typing until it is deleted. */
  wrong: string
}

interface TypingState {
  sentences: readonly TypedSentence[]
  sentenceIndex: number
  /** The words to type in the active sentence. */
  route: AnswerRoute
  wordIndex: number
  letters: WordLetters
  /**
   * Positions of the letters of the active word that the Show letter button filled in. They stay
   * when the letters are deleted.
   */
  shownPositions: readonly number[]
  /** Keys of the skipped words. */
  skippedKeys: readonly string[]
  /** Keys of the words that were mostly shown. */
  weakKeys: readonly string[]
  /** Keys of the words that were typed without help. A saved place does not keep them. */
  typedKeys: readonly string[]
  isCompleted: boolean
}

/** A place in a text, to continue from later. */
export interface TypingPlace {
  /** Position of the sentence in the text. */
  sentenceIndex: number
  /** Position in the text's own sentence. Words that an alternative adds are not counted. */
  wordIndex: number
  /** Keys of the skipped words. @default none */
  skippedKeys?: string[]
  /** Keys of the mostly shown words. @default none */
  weakKeys?: string[]
  /** Positions of the shown letters of the word at `wordIndex`. @default none */
  shownPositions?: number[]
}

/** A word that was just typed or skipped. */
export interface FinishedWord {
  /** The text's own word. */
  word: TextWord
  /** Whether it was typed, skipped or mostly shown. */
  outcome: WordOutcome
  /** The word as it was typed. */
  typed: string
  /** Number of letters that were missing when it was skipped. */
  missedCount: number
}

interface TypingRules {
  /** Accents must be typed exactly. */
  strictAccents: boolean
  /** The last letter of a word moves on without a space. */
  autoAdvance: boolean
}

/** Words asked for and skipped in a finished sentence. */
export interface TypedShare {
  wordCount: number
  skippedCount: number
}

/** The result of one keystroke: the next state, and what it caused. */
export interface TypingStep {
  /** The state after the keystroke. */
  core: TypingCore
  /** Whether the typed letter was correct. Missing when no letter was typed. */
  isCorrect?: boolean
  /** The word that the keystroke finished. */
  word?: FinishedWord
  /**
   * Words asked for and skipped in the finished sentence. Set only when another sentence
   * follows.
   */
  share?: TypedShare
}

const NO_LETTERS: WordLetters = { typed: '', wrong: '' }

/** The state at the first word to type of a sentence. */
function startSentence(
  sentences: readonly TypedSentence[],
  sentenceIndex: number,
): Pick<TypingState, 'sentenceIndex' | 'route' | 'wordIndex'> {
  const route = AnswerRoute.of(sentences[sentenceIndex])
  return { sentenceIndex, route, wordIndex: route.start }
}

/** The rules of typing a text word by word. Immutable: every keystroke returns a new core. */
export class TypingCore {
  private readonly state: TypingState

  private constructor(state: TypingState) {
    this.state = state
  }

  /** Open a text at its start, or at `place`. */
  static open(sentences: readonly TypedSentence[] = [], place?: TypingPlace): TypingCore {
    const start = startSentence(sentences, place?.sentenceIndex ?? 0)
    return new TypingCore({
      sentences,
      ...start,
      wordIndex: place?.wordIndex ?? start.wordIndex,
      letters: NO_LETTERS,
      shownPositions: place?.shownPositions ?? [],
      skippedKeys: place?.skippedKeys ?? [],
      weakKeys: place?.weakKeys ?? [],
      typedKeys: [],
      isCompleted: false,
    })
  }

  get sentenceIndex(): number {
    return this.state.sentenceIndex
  }

  get wordIndex(): number {
    return this.state.wordIndex
  }

  get letters(): WordLetters {
    return this.state.letters
  }

  get shownPositions(): readonly number[] {
    return this.state.shownPositions
  }

  get skippedKeys(): readonly string[] {
    return this.state.skippedKeys
  }

  get typedKeys(): readonly string[] {
    return this.state.typedKeys
  }

  get isCompleted(): boolean {
    return this.state.isCompleted
  }

  get activeSentence(): TypedSentence | undefined {
    return this.state.sentences[this.sentenceIndex]
  }

  get activeTokens(): readonly RouteWord[] {
    return this.state.route.words
  }

  get activeToken(): RouteWord | undefined {
    return this.isCompleted ? undefined : this.state.route.at(this.wordIndex)
  }

  /** The first spelling that still fits. The slots for missing letters follow it. */
  get activeSpelling(): string {
    return this.reading?.spelling ?? ''
  }

  /** True after the last word of a sentence was skipped, until the person moves on. */
  get isRevealed(): boolean {
    return this.skippedKeys.includes(this.activeKey)
  }

  /** Keys of the skipped and mostly shown words. */
  get missedKeys(): string[] {
    return [...this.skippedKeys, ...this.state.weakKeys]
  }

  get place(): Required<TypingPlace> {
    return {
      sentenceIndex: this.sentenceIndex,
      wordIndex: this.activeToken?.index ?? this.wordIndex,
      skippedKeys: [...this.skippedKeys],
      weakKeys: [...this.state.weakKeys],
      shownPositions: [...this.shownPositions],
    }
  }

  get skippedWords(): TextWord[] {
    return listTextWords(this.state.sentences, this.skippedKeys)
  }

  /** Skipped words and mostly shown words, in reading order. */
  get wordsToPractice(): TextWord[] {
    return listTextWords(this.state.sentences, this.missedKeys)
  }

  /** Whether the word at `position` of the active sentence is one to type. */
  isAsked(position: number): boolean {
    return this.state.route.isAsked(position)
  }

  /** Add sentences at the end. A completed text goes on with them. */
  add(added: readonly TypedSentence[]): TypingCore {
    const sentences = [...this.state.sentences, ...added]
    return this.with({
      sentences,
      ...(this.isCompleted && {
        ...startSentence(sentences, this.sentenceIndex + 1),
        isCompleted: false,
      }),
    })
  }

  type(char: string, rules: TypingRules): TypingStep {
    const { reading, letters } = this
    if (!reading || letters.wrong) {
      return { core: this }
    }
    if (char === ' ') {
      return this.isRevealed || reading.completed ? this.advance() : { core: this }
    }
    const hasLettersLeft = reading.open.some(
      (answer) => answer.text.length > letters.typed.length,
    )
    if (this.isRevealed || !hasLettersLeft) {
      return { core: this }
    }

    const letter = this.state.route.findLetter(this.wordIndex, {
      typed: letters.typed,
      char,
      strictAccents: rules.strictAccents,
    })
    if (!letter) {
      return { core: this.with({ letters: { ...letters, wrong: char } }), isCorrect: false }
    }
    const next = { ...letters, typed: letters.typed + letter }
    return { ...this.settle(next, rules.autoAdvance), isCorrect: true }
  }

  /** Delete the wrong letter if there is one, otherwise the last correct letter. */
  erase(): TypingCore {
    const { typed, wrong } = this.letters
    return this.with({
      letters: { typed: wrong ? typed : typed.slice(0, -1), wrong: '' },
    })
  }

  /** Fill in the next letter, or move on from a full word. A wrong letter is removed. */
  peek(rules: Pick<TypingRules, 'autoAdvance'>): TypingStep {
    if (this.isRevealed) {
      return { core: this }
    }
    const { typed, wrong } = this.letters
    const letter = this.activeSpelling[typed.length]
    if (letter) {
      const shown = this.with({ shownPositions: union(this.shownPositions, [typed.length]) })
      return shown.settle({ typed: typed + letter, wrong: '' }, rules.autoAdvance)
    }
    return wrong ? this.settle({ typed, wrong: '' }, rules.autoAdvance) : this.advance()
  }

  /**
   * Skip the word and show it. The last word of a sentence stays on screen to be read, and a
   * second skip moves on.
   */
  skip(): TypingStep {
    if (!this.activeToken) {
      return { core: this }
    }
    if (this.isRevealed) {
      return this.advance()
    }
    const word = this.finishWord('skipped')
    const changes = {
      skippedKeys: [...this.skippedKeys, this.activeKey],
      letters: NO_LETTERS,
    }
    return this.state.route.isLast(this.wordIndex)
      ? { core: this.with(changes), word }
      : { ...this.moveOn(changes), word }
  }

  private get activeKey(): string {
    return this.activeToken ? formatWordKey(this.sentenceIndex, this.activeToken.key) : ''
  }

  private get reading(): AnswerReading | undefined {
    return this.activeToken
      ? this.state.route.read(this.wordIndex, this.letters.typed)
      : undefined
  }

  private with(changes: Partial<TypingState>): TypingCore {
    return new TypingCore({ ...this.state, ...changes })
  }

  /** Set the letters, and move on if they finish the word and no longer spelling fits. */
  private settle(letters: WordLetters, autoAdvance: boolean): TypingStep {
    const next = this.with({ letters })
    const { reading } = next
    const isLastSentence = this.sentenceIndex === this.state.sentences.length - 1
    const canAdvance = autoAdvance
      ? reading?.isSettled
      : isLastSentence && reading?.endsSentence
    return canAdvance ? next.advance() : { core: next }
  }

  /** Leave the active word, which is complete or was skipped. */
  private advance(): TypingStep {
    const { route, skippedKeys, weakKeys, typedKeys } = this.state
    const completed = this.reading?.completed
    const outcome =
      completed && this.activeToken && !this.isRevealed
        ? judgeTyping({
            typed: completed.text,
            shownPositions: this.shownPositions,
          })
        : undefined
    const step = this.moveOn({
      skippedKeys: outcome === 'skipped' ? [...skippedKeys, this.activeKey] : skippedKeys,
      weakKeys: outcome === 'weak' ? [...weakKeys, this.activeKey] : weakKeys,
      typedKeys: outcome === 'typed' ? [...typedKeys, this.activeKey] : typedKeys,
      route: completed?.alternative
        ? route.take(this.wordIndex, completed.alternative)
        : route,
      letters: NO_LETTERS,
    })
    return { ...step, word: outcome && this.finishWord(outcome) }
  }

  /** Apply `changes` and go to the next word, the next sentence or the end. */
  private moveOn(changes: Partial<TypingState>): TypingStep {
    const { route, sentences, skippedKeys } = { ...this.state, ...changes }
    const next = this.with({ ...changes, shownPositions: [] })
    if (!route.isLast(this.wordIndex)) {
      return { core: next.with({ wordIndex: this.wordIndex + 1 }) }
    }
    const sentenceIndex = this.sentenceIndex + 1
    if (sentenceIndex >= sentences.length) {
      return { core: next.with({ isCompleted: true }) }
    }
    const keys = route.asked.map((word) => formatWordKey(this.sentenceIndex, word.key))
    return {
      core: next.with(startSentence(sentences, sentenceIndex)),
      share: {
        wordCount: keys.length,
        skippedCount: keys.filter((key) => skippedKeys.includes(key)).length,
      },
    }
  }

  private finishWord(outcome: WordOutcome): FinishedWord | undefined {
    const { typed } = this.letters
    const [word] = listTextWords(this.state.sentences, [this.activeKey])
    const missedCount = outcome === 'skipped' ? this.activeSpelling.length - typed.length : 0
    return word && { word, outcome, typed, missedCount }
  }
}
