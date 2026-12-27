import { hasDetails } from '~/utils/storage/profile/account-details'
import { joinKnownWords } from '~/utils/storage/profile/known-words'
import type { LocalAccount, ProfileSnapshot } from '~/utils/storage/profile/profile-schema'
import { formatProgressKey, formatWordId } from '~/utils/storage/profile/record-keys'

function pickLatest<T extends { updatedAtMs: number }>(own: T | undefined, other: T): T {
  return own && own.updatedAtMs >= other.updatedAtMs ? own : other
}

/**
 * Keep the latest account, but take the name, place and age from the other one if the latest
 * has none.
 */
function mergeAccounts(local: LocalAccount, incoming: LocalAccount): LocalAccount {
  const latest = pickLatest(local, incoming)
  const other = latest === local ? incoming : local
  const resetTimes = [local, incoming].map((account) => account.progressResetAtMs ?? 0)
  const named = hasDetails(latest) ? latest : other
  return {
    ...latest,
    displayName: named.displayName,
    place: named.place,
    ageRange: named.ageRange,
    // A reset on one device also applies to the other.
    progressResetAtMs: Math.max(...resetTimes) || undefined,
  }
}

/**
 * Merge a profile into the local one. For a story or a missed word in both,
 * the latest version is kept. Known words are joined.
 */
export function mergeSnapshots(
  local: ProfileSnapshot | null,
  incoming: ProfileSnapshot,
): ProfileSnapshot {
  if (!local) {
    return incoming
  }

  const accountId = local.account.id

  const sessions = new Map(local.sessions.map((item) => [formatProgressKey(item), item]))
  for (const item of incoming.sessions) {
    const key = formatProgressKey(item)
    const own = sessions.get(key)
    sessions.set(key, {
      ...pickLatest(own, item),
      id: `${accountId}:${key}`,
      accountId,
      finishedOnce: [own, item].some((entry) => entry?.completed || entry?.finishedOnce),
    })
  }

  const account = { ...mergeAccounts(local.account, incoming.account), id: accountId }
  const resetAtMs = account.progressResetAtMs ?? 0

  const words = new Map(
    local.skippedWords
      .filter((item) => item.updatedAtMs > resetAtMs)
      .map((item) => [item.id, item]),
  )
  for (const item of incoming.skippedWords.filter((entry) => entry.updatedAtMs > resetAtMs)) {
    const id = formatWordId(accountId, item)
    const own = words.get(id)
    words.set(id, {
      ...pickLatest(own, item),
      id,
      accountId,
      skipCount: Math.max(own?.skipCount ?? 0, item.skipCount),
      weakCount: Math.max(own?.weakCount ?? 0, item.weakCount),
    })
  }

  return {
    account: { ...account, knownWords: joinKnownWords([local, incoming]) },
    sessions: [...sessions.values()].filter((item) => item.updatedAtMs > resetAtMs),
    skippedWords: [...words.values()],
  }
}
