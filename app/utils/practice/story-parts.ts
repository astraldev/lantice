/** Sentences that open a new part, so that each part holds about the same number of words. */
export function findPartStarts(
  sentences: readonly { tokens: readonly unknown[] }[],
  maxWords: number,
): number[] {
  const total = sentences.reduce((sum, sentence) => sum + sentence.tokens.length, 0)
  const share = total / Math.ceil(total / maxWords)
  const starts: number[] = []
  let words = 0
  for (const [index, sentence] of sentences.entries()) {
    if (words >= share * (starts.length + 1)) {
      starts.push(index)
    }
    words += sentence.tokens.length
  }
  return starts
}
