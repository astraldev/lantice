/** Build a stable lookup key for a word position within a story. */
export function formatWordKey(sentenceIndex: number, wordIndex: number): string {
  return `${sentenceIndex}:${wordIndex}`
}
