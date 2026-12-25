import { useMounted } from '@vueuse/core'
import { onUnmounted, watch } from 'vue'
import type { Ref } from 'vue'

import type { PlayableStory, PlayableText } from '#shared/types/corpus'
import { useSessionStore } from '~/practice/stores/session/session'
import type { SessionOptions } from '~/practice/stores/session/session'

/** Open the text of a practice page, and close it when the page is left. */
export function useSessionText(
  text: Readonly<Ref<PlayableText | PlayableStory | null | undefined>>,
  options: SessionOptions = {},
) {
  const session = useSessionStore()
  const isMounted = useMounted()

  // Both pages of a page change read the same session store. A text opened before this page is
  // mounted would replace the words on the old page while it fades out.
  watch(
    () => isMounted.value && text.value,
    (next) => (next ? session.open(next, options) : session.close()),
  )

  onUnmounted(session.close)
}
