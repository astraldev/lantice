import { createGlobalState, useMemoize } from '@vueuse/core'
import { onMounted } from 'vue'

import { useSettingsStore } from '~/stores/profile/settings'
import type { Sound } from '~/utils/sounds'

/** Outlives the typing screen, so the end of a story does not cut the sound off. */
const usePlayer = createGlobalState(() => {
  let context: AudioContext | undefined

  /** The files are quiet by themselves, because phones can ignore a volume that the page sets. */
  const load = useMemoize(async (name: Exclude<Sound, 'off'>) => {
    context ??= new AudioContext()
    const file = await $fetch<ArrayBuffer>(`/sounds/${name}.mp3`, {
      responseType: 'arrayBuffer',
    })
    return { context, sound: await context.decodeAudioData(file) }
  })

  return { load }
})

/** Play a short sound for a finished sentence. */
export function useCompletionSound() {
  const settings = useSettingsStore()
  const player = usePlayer()

  async function playCompletion() {
    if (settings.sound === 'off') {
      return
    }
    const { context, sound } = await player.load(settings.sound)
    // A browser holds a page's sound back until the person has typed or tapped.
    await context.resume()
    const source = new AudioBufferSourceNode(context, { buffer: sound })
    source.connect(context.destination)
    source.start()
  }

  onMounted(() => {
    if (settings.sound !== 'off') {
      // Typing goes on without a sound when the file does not load.
      player.load(settings.sound).catch(() => {})
    }
  })

  return { playCompletion }
}
