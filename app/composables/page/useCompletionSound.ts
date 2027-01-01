import { createGlobalState } from '@vueuse/core'
import { onMounted } from 'vue'

import { useSettingsStore } from '~/stores/profile/settings'

/** Quiet by itself, because phones can ignore a volume that the page sets. */
const SOUND_PATH = '/sounds/sentence-finished.mp3'

/** Outlives the typing screen, so the end of a story does not cut the sound off. */
const usePlayer = createGlobalState(() => {
  let loading: Promise<{ context: AudioContext; sound: AudioBuffer }> | undefined

  async function fetchSound() {
    const context = new AudioContext()
    const file = await $fetch<ArrayBuffer>(SOUND_PATH, {
      responseType: 'arrayBuffer',
    })
    return { context, sound: await context.decodeAudioData(file) }
  }

  function load() {
    loading ??= fetchSound()
    return loading
  }

  return { load }
})

/** Play a short sound for a finished sentence. */
export function useCompletionSound() {
  const settings = useSettingsStore()
  const player = usePlayer()

  async function playCompletion() {
    if (!settings.hasSounds) {
      return
    }
    const { context, sound } = await player.load()
    // A browser holds a page's sound back until the person has typed or tapped.
    await context.resume()
    const source = new AudioBufferSourceNode(context, { buffer: sound })
    source.connect(context.destination)
    source.start()
  }

  onMounted(() => {
    if (settings.hasSounds) {
      // Typing goes on without a sound when the file does not load.
      player.load().catch(() => {})
    }
  })

  return { playCompletion }
}
