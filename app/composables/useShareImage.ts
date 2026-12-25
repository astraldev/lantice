import { onMounted, shallowRef, watch } from 'vue'
import type { ShallowRef, WatchSource } from 'vue'

import { downloadFile } from '~/utils/browser/download-file'

/**
 * Replace each `<use>` with the drawing it loads, because html-to-image draws a `<use>` out of
 * place.
 */
async function inlineDrawings(element: HTMLElement) {
  const links = [...element.querySelectorAll('use')]

  await Promise.all(
    links.map(async (link) => {
      const [path = '', id = ''] = (link.getAttribute('href') ?? '').split('#')
      const text = await $fetch<string>(path, { responseType: 'text' })
      const drawing = new DOMParser()
        .parseFromString(text, 'image/svg+xml')
        .querySelector(`#${id}`)
      if (drawing) {
        drawing.removeAttribute('id')
        link.replaceWith(drawing)
      }
    }),
  )
}

/** Turn an element into a picture to share or save. Draws it again when `look` changes. */
export function useShareImage(
  target: Readonly<ShallowRef<HTMLElement | null>>,
  look: WatchSource,
  fileName: string,
) {
  const isReady = shallowRef(false)
  const hasFailed = shallowRef(false)
  const canShare = shallowRef(false)
  let drawing: Promise<File | undefined> = Promise.resolve(undefined)

  async function createFile(): Promise<File | undefined> {
    const element = target.value
    if (!element) {
      return undefined
    }

    try {
      const { toBlob } = await import('html-to-image')
      await inlineDrawings(element)
      const image = await toBlob(element, { pixelRatio: 1080 / element.offsetWidth })
      if (!image) {
        throw new Error('The browser returned no image')
      }

      const file = new File([image], fileName, { type: image.type })
      canShare.value = navigator.canShare?.({ files: [file] }) ?? false
      isReady.value = true
      return file
    } catch {
      hasFailed.value = true
      return undefined
    }
  }

  function draw() {
    hasFailed.value = false
    drawing = createFile()
  }

  async function share(text: string) {
    const file = await drawing
    if (!file) {
      return
    }

    try {
      await navigator.share({ files: [file], text })
    } catch (error) {
      // Closing the share sheet also throws, but is not an error.
      if (error instanceof DOMException && error.name === 'AbortError') {
        return
      }
      canShare.value = false
    }
  }

  async function save() {
    const file = await drawing
    if (file) {
      downloadFile(file)
    }
  }

  // Draws before the click, because Safari opens the share sheet only directly after one.
  onMounted(draw)
  watch(look, draw, { flush: 'post' })

  return { isReady, hasFailed, canShare, draw, share, save }
}
