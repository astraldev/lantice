import { upperFirst } from 'es-toolkit'

import type { TokenExtensionEntry } from '#shared/data/corpus/token-extensions'
import type { AlignedSentence, PlayableSentence, TargetWordToken } from '#shared/types/corpus'
import { doesCharMatch } from '#shared/utils/diacritics'

/** Other wording that counts as correct in place of one or more words. */
type TokenAlternative = TokenExtensionEntry<'alternatives'>

/** A word to type. The key stays unique when an alternative adds words to the sentence. */
export interface RouteWord extends TargetWordToken {
  /**
   * Position in the story's sentence, such as `3`. An added word gets `3.1`, `3.2` and so on.
   */
  key: string
  /** Position within the alternative, from 0. */
  part: number
}

/** One spelling that is accepted for a word. */
interface AnswerCandidate {
  /** The accepted spelling. */
  text: string
  /** The alternative that starts with this spelling. Missing for the story's own word. */
  alternative?: TokenAlternative
}

/** A place within an alternative that is being typed. */
interface FollowingPlace {
  /** Alternative being typed. */
  alternative: TokenAlternative
  /** Position of the word within the alternative, from 0. */
  offset: number
}

/** What the typed letters mean for one word. */
export interface AnswerReading {
  /**
   * Accepted spellings that start with the typed letters. The story's own word comes first.
   */
  open: AnswerCandidate[]
  /** The first spelling that still fits. The slots for missing letters follow it. */
  spelling: string
  /** The spelling that the letters already complete, if there is one. */
  completed?: AnswerCandidate
  /** True when the word is complete and no longer spelling fits. */
  isSettled: boolean
  /** True when the word is settled and the last one of the sentence. */
  endsSentence: boolean
}

interface TypedLetter {
  /** Letters typed before it. */
  typed: string
  char: string
  /** Accents must be typed exactly. */
  strictAccents: boolean
}

type RouteSentence = Pick<AlignedSentence, 'tokens'> & Pick<PlayableSentence, 'gapIndex'>

/**
 * The words to type in one sentence. After the first word of an alternative, its other words
 * follow.
 */
export class AnswerRoute {
  readonly words: readonly RouteWord[]

  /** Position of the only word to type, in a sentence where the others are filled in. */
  private readonly gapIndex?: number

  private constructor(words: readonly RouteWord[], gapIndex?: number) {
    this.words = words
    this.gapIndex = gapIndex
  }

  /** The route of a sentence before anything is typed. */
  static of(sentence: RouteSentence = { tokens: [] }): AnswerRoute {
    return new AnswerRoute(
      sentence.tokens.map((token) => ({ ...token, key: String(token.index), part: 0 })),
      sentence.gapIndex,
    )
  }

  /** Position of the first word to type. */
  get start(): number {
    return this.gapIndex ?? 0
  }

  /** The words to type, without those already filled in. */
  get asked(): readonly RouteWord[] {
    return this.words.filter(
      (word) => this.gapIndex === undefined || word.index === this.gapIndex,
    )
  }

  /** Whether the word at `position` is the last one to type. */
  isLast(position: number): boolean {
    return this.gapIndex !== undefined || position + 1 >= this.words.length
  }

  at(position: number): RouteWord | undefined {
    return this.words[position]
  }

  /**
   * List the spellings for `position` that start with `typed`. The story's own word comes
   * first.
   */
  candidates(position: number, typed: string): AnswerCandidate[] {
    const word = this.words[position]
    if (!word) {
      return []
    }
    // An alternative that replaces few words can still turn into one that replaces more, not
    // the reverse.
    const alternatives = (word.ext?.alternatives ?? []).toSorted((a, b) => a.span - b.span)
    const others = alternatives.map((alternative) => ({
      text: this.readWords(word, alternative)[0] ?? '',
      alternative,
    }))
    return [{ text: word.text }, ...others].filter(
      (candidate) => candidate.text && candidate.text.startsWith(typed),
    )
  }

  /**
   * Find the correct letter for `char`, such as `é` for a typed `e`. Undefined when `char` is
   * wrong.
   */
  findLetter(position: number, letter: TypedLetter): string | undefined {
    const { typed, char, strictAccents } = letter
    return this.candidates(position, typed)
      .map((candidate) => candidate.text[typed.length])
      .find(
        (expected) =>
          expected !== undefined && doesCharMatch({ typed: char, expected, strictAccents }),
      )
  }

  /** Read what the letters `typed` mean for the word at `position`. */
  read(position: number, typed: string): AnswerReading {
    const open = this.candidates(position, typed)
    const completed = open.find((candidate) => candidate.text === typed)
    const hasLonger = open.some((candidate) => candidate.text.length > typed.length)
    const isSettled = completed !== undefined && !hasLonger
    return {
      open,
      spelling: open[0]?.text ?? '',
      completed,
      isSettled,
      endsSentence: isSettled && this.endsWith(position, completed),
    }
  }

  /**
   * Return a route with the words of `alternative` in place of the story's words at
   * `position`.
   */
  take(position: number, alternative: TokenAlternative): AnswerRoute {
    const replaced = this.words.slice(position, position + alternative.span)
    const first = replaced[0]
    const last = replaced.at(-1)
    if (!first || !last) {
      return this
    }
    const texts = this.readWords(first, alternative)
    const lastPart = texts.length - 1
    const added = texts.map((text, offset): RouteWord => {
      const part = first.part + offset
      const word: RouteWord = {
        index: first.index,
        text,
        key: part === 0 ? String(first.index) : `${first.index}.${part}`,
        part,
      }
      if (offset === 0 && first.leadingPunct) {
        word.leadingPunct = first.leadingPunct
      }
      if (offset === lastPart && last.trailingPunct) {
        word.trailingPunct = last.trailingPunct
      }
      const following = offset > 0 ? this.readFollowing(first, { alternative, offset }) : []
      if (following.length > 0) {
        word.ext = { alternatives: following }
      }
      return word
    })
    return new AnswerRoute(
      [
        ...this.words.slice(0, position),
        ...added,
        ...this.words.slice(position + alternative.span),
      ],
      this.gapIndex,
    )
  }

  private endsWith(position: number, candidate: AnswerCandidate): boolean {
    if (this.gapIndex !== undefined) {
      return true
    }
    const span = candidate.alternative?.span ?? 1
    const wordCount = candidate.alternative?.words.split(' ').length ?? 1
    return wordCount === 1 && position + span >= this.words.length
  }

  private readWords(word: RouteWord, alternative: TokenAlternative): string[] {
    const [head = '', ...rest] = alternative.words.split(' ')
    // When the word moves back unchanged, it is a name. Its capital does not mark the sentence
    // start.
    const isMovedName = rest.includes(word.text)
    const isCapitalized =
      word.part === 0 && /^\p{Lu}/u.test(word.text) && !/^I\b/u.test(word.text) && !isMovedName
    const start = isCapitalized ? upperFirst(head) : head
    return [start, ...rest]
  }

  private readFollowing(word: RouteWord, place: FollowingPlace): TokenAlternative[] {
    const { alternative: taken, offset } = place
    const takenWords = taken.words.split(' ')
    const typedWords = takenWords.slice(0, offset)
    const following: TokenAlternative[] = []

    for (const other of word.ext?.alternatives ?? []) {
      const otherWords = other.words.split(' ')
      const sharesStart = typedWords.every((text, index) => text === otherWords[index])
      const nextWord = otherWords[offset]
      if (!sharesStart || !nextWord || nextWord === takenWords[offset]) {
        continue
      }
      const extraSpan = other.span - taken.span
      if (extraSpan >= 0) {
        following.push({
          words: otherWords.slice(offset).join(' '),
          span: takenWords.length - offset + extraSpan,
        })
      }
    }
    return following
  }
}
