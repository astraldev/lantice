/** Sentences of one part, from `start` up to but not including `end`. */
export interface StoryPart {
  start: number
  end: number
}

interface StoryPartsOptions {
  /** Words a part may hold before the story is split. */
  maxWords: number
}

/** A long story cut at sentence ends into parts of about the same length. */
export class StoryParts {
  private readonly parts: readonly StoryPart[]

  private constructor(parts: readonly StoryPart[]) {
    this.parts = parts
  }

  /** Split as few times as the limit allows, at the sentence ends nearest to equal shares. */
  static of(sentences: readonly { tokens: readonly unknown[] }[], options: StoryPartsOptions) {
    const ends: number[] = []
    let words = 0
    for (const sentence of sentences) {
      words += sentence.tokens.length
      ends.push(words)
    }
    const count = Math.max(1, Math.ceil(words / options.maxWords))
    const share = words / count
    const starts = [0]
    for (let part = 1; part < count; part += 1) {
      const previous = starts.at(-1) ?? 0
      // Leaves at least one sentence for each part still to come.
      const last = sentences.length - (count - part)
      let best = previous + 1
      for (let start = best; start <= last; start += 1) {
        const distance = Math.abs((ends[start - 1] ?? 0) - share * part)
        if (distance < Math.abs((ends[best - 1] ?? 0) - share * part)) {
          best = start
        }
      }
      starts.push(best)
    }
    return new StoryParts(
      starts.map((start, index) => ({ start, end: starts[index + 1] ?? sentences.length })),
    )
  }

  get count(): number {
    return this.parts.length
  }

  /** The part at a position, from 0. */
  at(index: number): StoryPart | undefined {
    return this.parts[index]
  }

  /** Position of the part that holds a sentence. */
  indexOf(sentenceIndex: number): number {
    return this.parts.findIndex(
      (part) => sentenceIndex >= part.start && sentenceIndex < part.end,
    )
  }

  /** Whether a sentence opens a part after the first one. */
  startsPart(sentenceIndex: number): boolean {
    return sentenceIndex > 0 && this.parts.some((part) => part.start === sentenceIndex)
  }
}
