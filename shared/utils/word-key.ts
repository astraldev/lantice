/** Build a stable lookup key for a word position within a story. */
export function formatWordKey(sentenceIndex: number, wordIndex: number | string): string {
  return `${sentenceIndex}:${wordIndex}`
}

/** Key of the story's own word, when an alternative put several words in its place. */
export function readSourceKey(key: string): string {
  return key.split('.')[0] ?? key
}
