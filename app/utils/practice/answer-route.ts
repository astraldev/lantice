import type { TokenExtensionEntry } from '~~/shared/data/token-extensions'
import type { TargetWordToken } from '~~/shared/types/corpus'

/** Other wording that counts as correct from a word on. */
export type TokenAlternative = TokenExtensionEntry<'alternatives'>

/** A word to type, with a key that stays unique when an alternative puts new words in. */
export interface RouteWord extends TargetWordToken {
  /** The story's word position, then the word's place in the wording that replaced it. */
  key: string
  /** Place within the wording that replaced the story's word, from 0. */
  part: number
}

/** A spelling the word at a position accepts, and the alternative it starts, if any. */
export interface AnswerCandidate {
  /** Spelling of the word at that position. */
  text: string
  /** Alternative the spelling starts, or none for the story's own word. */
  alternative?: TokenAlternative
}

/** An alternative taken at a word, and the place within its words that typing has reached. */
interface FollowingPlace {
  /** Alternative being typed. */
  alternative: TokenAlternative
  /** Its word that typing has reached, from 0. */
  offset: number
}

/** What the letters typed so far reach at one word. */
export interface AnswerReading {
  /** Ways to type the word that still fit, the story's own first. */
  open: AnswerCandidate[]
  /** Spelling being followed, which the word slots show. */
  spelling: string
  /** Way the letters already complete, if any. */
  completed?: AnswerCandidate
  /** Whether the word is complete, with no longer spelling still open. */
  isSettled: boolean
  /** Whether finishing here ends the sentence, with no longer spelling still open. */
  endsSentence: boolean
}

/** The words one sentence asks for. Typing the first word of an alternative puts its words in. */
export class AnswerRoute {
  readonly words: readonly RouteWord[]

  private constructor(words: readonly RouteWord[]) {
    this.words = words
  }

  /** The route of a sentence before anything is typed. */
  static of(tokens: readonly TargetWordToken[]): AnswerRoute {
    return new AnswerRoute(
      tokens.map((token) => ({ ...token, key: String(token.index), part: 0 })),
    )
  }

  /** Number of words left to type, counting words an alternative put in. */
  get length(): number {
    return this.words.length
  }

  /** Word at `position`, if there is one. */
  at(position: number): RouteWord | undefined {
    return this.words[position]
  }

  /** Ways to type the word at `position` that still fit `typed`, the story's own first. */
  candidates(position: number, typed: string): AnswerCandidate[] {
    const word = this.words[position]
    if (!word) {
      return []
    }
    // Typing can turn from an alternative only to one that replaces as many words or more.
    const alternatives = (word.ext?.alternatives ?? []).toSorted((a, b) => a.span - b.span)
    const others = alternatives.map((alternative) => ({
      text: this.readWords(word, alternative)[0] ?? '',
      alternative,
    }))
    return [{ text: word.text }, ...others].filter(
      (candidate) => candidate.text && candidate.text.startsWith(typed),
    )
  }

  /** What the letters `typed` reach at `position`. */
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
      endsSentence: isSettled && this.isLastWord(position, completed),
    }
  }

  /** The route with `alternative` in place of the words it replaces from `position`. */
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
    return new AnswerRoute([
      ...this.words.slice(0, position),
      ...added,
      ...this.words.slice(position + alternative.span),
    ])
  }

  private isLastWord(position: number, candidate: AnswerCandidate): boolean {
    const span = candidate.alternative?.span ?? 1
    const wordCount = candidate.alternative?.words.split(' ').length ?? 1
    return wordCount === 1 && position + span >= this.words.length
  }

  private readWords(word: RouteWord, alternative: TokenAlternative): string[] {
    const [head = '', ...rest] = alternative.words.split(' ')
    const isCapitalized =
      word.part === 0 && /^\p{Lu}/u.test(word.text) && !/^I\b/u.test(word.text)
    const start = isCapitalized ? head.charAt(0).toLocaleUpperCase() + head.slice(1) : head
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
