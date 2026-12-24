/** Build a stable lookup key for a word within a story, from the word's key in its sentence. */
export function formatWordKey(sentenceIndex: number, wordKey: number | string): string {
  return `${sentenceIndex}:${wordKey}`
}

/** Key of the story's own word, when an alternative put several words in its place. */
export function readSourceKey(key: string): string {
  return key.split('.')[0] ?? key
}
