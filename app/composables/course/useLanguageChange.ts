import { watch } from 'vue'

import type { LanguageCode } from '#shared/types/corpus'
import { useSettingsStore } from '~/stores/profile/settings'

/** Run `onChange` when the chosen language changes while this page is open, also from another tab. */
export function useLanguageChange(onChange: (previous: LanguageCode) => void) {
  const settings = useSettingsStore()

  // The saved language is read after the page opens. That is not a change, so it has no `previous`.
  watch(
    () => settings.isCourseReady && settings.course.language,
    (_language, previous) => {
      if (previous) {
        onChange(previous)
      }
    },
  )
}
