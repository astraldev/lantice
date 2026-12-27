import { sortBy } from 'es-toolkit'

import type { PracticeWord } from '#shared/types/word'
import type { LocalAccount, ProfileSnapshot } from '~/utils/storage/profile/profile-schema'

/** Format a word with its language, so that capital letters make no difference. */
export function formatSpelling(entry: Pick<PracticeWord, 'language' | 'word'>): string {
  return `${entry.language}:${entry.word.toLowerCase()}`
}

/**
 * Join the known words of profiles, each with its latest time, without those from before a reset.
 * Up to version 1.5.2 the app had no list of them, and saved them in each story and as words that
 * left the practice list. A page of that version can still be open.
 */
export function joinKnownWords(
  profiles: ProfileSnapshot[],
): NonNullable<LocalAccount['knownWords']> {
  const resetAtMs = Math.max(...profiles.map((item) => item.account.progressResetAtMs ?? 0))
  const entries = profiles.flatMap(({ account, sessions, skippedWords }) => [
    ...Object.entries(account.knownWords ?? {}),
    ...sessions.flatMap((item) =>
      (item.typedWords ?? []).map(
        (word) => [formatSpelling({ ...item, word }), item.updatedAtMs] as const,
      ),
    ),
    ...skippedWords
      .filter((item) => item.practicedAtMs !== undefined)
      .map((item) => [formatSpelling(item), item.updatedAtMs] as const),
  ])
  const latestLast = sortBy(entries, [([, typedAtMs]) => typedAtMs])
  return Object.fromEntries(latestLast.filter(([, typedAtMs]) => typedAtMs > resetAtMs))
}
