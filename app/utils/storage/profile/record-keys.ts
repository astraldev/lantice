import type { PracticeWord } from '#shared/types/word'
import { formatSpelling } from '~/utils/storage/profile/known-words'
import type { PracticeSessionRecord } from '~/utils/storage/profile/profile-schema'

/** Format the key of a story's progress. Each direction has its own. */
export function formatProgressKey(
  entry: Pick<PracticeSessionRecord, 'storyId' | 'direction'>,
): string {
  return entry.direction === 'to-english' ? `${entry.storyId}:en` : entry.storyId
}

/** Format the database id of a saved word. */
export function formatWordId(
  accountId: string,
  entry: Pick<PracticeWord, 'language' | 'word'>,
): string {
  return `${accountId}:${formatSpelling(entry)}`
}
