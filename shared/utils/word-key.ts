/** Format the key of a word in a text, such as `2:5`. */
export function formatWordKey(sentenceIndex: number, wordKey: number | string): string {
  return `${sentenceIndex}:${wordKey}`
}

/** Return the key of the story's own word for a word that an alternative added. */
export function readSourceKey(key: string): string {
  return key.split('.')[0] ?? key
}
