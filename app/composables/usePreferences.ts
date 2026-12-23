import { computed } from 'vue'

import { useAccountStore } from '~/stores/profile/account'

/** Typing preferences as values that controls can change. */
export function usePreferences() {
  const accountStore = useAccountStore()

  const showWordSlots = computed({
    get: () => accountStore.preferences.showWordSlots,
    set: (value) => void accountStore.updatePreferences({ showWordSlots: value }),
  })
  const strictAccents = computed({
    get: () => accountStore.preferences.strictAccents,
    set: (value) => void accountStore.updatePreferences({ strictAccents: value }),
  })

  return { showWordSlots, strictAccents }
}
