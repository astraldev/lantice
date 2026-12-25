/** Sentences that translate each other. */
export interface SentencePair {
  /** English text. */
  sourceText: string
  /** Translation. */
  targetText: string
}

interface TextSpan {
  english: string[]
  target: string[]
}

interface PairingStep {
  /** Lowest cost of pairing everything up to here. */
  cost: number
  /** Sentences of each side before this pairing. */
  from?: { english: number; target: number }
}

/**
 * How sentences of the two languages pair up, after Gale and Church's aligner:
 * https://aclanthology.org/J93-1004/
 */
const PAIRING = {
  /**
   * How many English and translated sentences may pair, and what a pairing other than one to
   * one costs. A sentence that one side left out joins its neighbour.
   */
  shapes: [
    { english: 1, target: 1, cost: 0 },
    { english: 2, target: 1, cost: 2.3 },
    { english: 1, target: 2, cost: 2.3 },
    { english: 2, target: 2, cost: 4.4 },
    { english: 3, target: 1, cost: 4.4 },
    { english: 1, target: 3, cost: 4.4 },
  ],
  /** Variance of the length of a translation, from the same paper. */
  lengthVariance: 6.8,
  /** Cost for each name or number that is on one side of a pair only. */
  sharedWordCost: 4,
}
/** Names and numbers, which stay the same in a translation. */
const SHARED_WORD = /\p{Lu}[\p{L}\p{M}]{2,}|\d+/gu

/** Characters in a run of sentences, without the space around it. */
function countChars(texts: string[]): number {
  return texts.join('').trim().length
}

/** Words in either list that the other list lacks, counting repeats. */
function countUnmatched(english: string[], target: string[]): number {
  const left = [...target]
  let unmatched = 0
  for (const word of english) {
    const index = left.indexOf(word)
    if (index === -1) {
      unmatched += 1
    } else {
      left.splice(index, 1)
    }
  }
  return unmatched + left.length
}

/**
 * Compute how unlikely it is that the English and translated sentences of `span` belong
 * together.
 */
function measureMismatch(
  span: TextSpan,
  whole: { ratio: number; shared: Set<string> },
): number {
  const englishChars = countChars(span.english)
  const gap = countChars(span.target) - englishChars * whole.ratio
  const spread = gap / Math.sqrt(Math.max(englishChars, 1) * PAIRING.lengthVariance)
  const readShared = (texts: string[]) =>
    (texts.join('').match(SHARED_WORD) ?? []).filter((word) => whole.shared.has(word))
  const unmatched = countUnmatched(readShared(span.english), readShared(span.target))
  return (spread * spread) / 2 + unmatched * PAIRING.sharedWordCost
}

/** Names and numbers that both texts contain. */
function findSharedWords(english: string[], target: string[]): Set<string> {
  const englishWords = new Set(english.join('').match(SHARED_WORD))
  const targetWords = target.join('').match(SHARED_WORD) ?? []
  return new Set(targetWords.filter((word) => englishWords.has(word)))
}

/** Compute the cheapest way to reach every combination of English and translated sentences. */
function computeSteps(english: string[], target: string[]): PairingStep[][] {
  const whole = {
    ratio: countChars(target) / Math.max(countChars(english), 1),
    shared: findSharedWords(english, target),
  }
  const steps: PairingStep[][] = Array.from({ length: english.length + 1 }, (_row, e) =>
    Array.from({ length: target.length + 1 }, (_step, t) => ({
      cost: e + t === 0 ? 0 : Infinity,
    })),
  )
  for (const [e, row] of steps.entries()) {
    for (const [t, step] of row.entries()) {
      for (const pairing of PAIRING.shapes) {
        const next = steps[e + pairing.english]?.[t + pairing.target]
        if (!next || step.cost === Infinity) {
          continue
        }
        const span = {
          english: english.slice(e, e + pairing.english),
          target: target.slice(t, t + pairing.target),
        }
        const cost = step.cost + pairing.cost + measureMismatch(span, whole)
        if (cost < next.cost) {
          next.cost = cost
          next.from = { english: e, target: t }
        }
      }
    }
  }
  return steps
}

/** Pair the sentences of both sides by their lengths, joining those that have no partner. */
export function pairSentences(english: string[], target: string[]): SentencePair[] {
  const steps = computeSteps(english, target)
  const pairs: SentencePair[] = []
  let end = { english: english.length, target: target.length }
  for (let from = steps[end.english]?.[end.target]?.from; from;) {
    pairs.unshift({
      sourceText: english.slice(from.english, end.english).join(''),
      targetText: target.slice(from.target, end.target).join(''),
    })
    end = from
    from = steps[end.english]?.[end.target]?.from
  }
  return pairs
}
