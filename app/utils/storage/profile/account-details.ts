import type { LocalAccount } from '~/utils/storage/profile/profile-schema'

/** Name of a profile until the person enters one. */
export const DEFAULT_NAME = 'Learner'

/** Whether the person entered a name, place or age range. */
export function hasDetails(account: LocalAccount): boolean {
  return account.displayName !== DEFAULT_NAME || Boolean(account.place ?? account.ageRange)
}
