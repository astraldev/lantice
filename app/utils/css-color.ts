/** Red, green, blue and alpha from 0 to 1, as WebGL expects them. */
type RgbaTuple = [number, number, number, number]

/** Colors of an element. */
interface ElementColorPair {
  /** Its `background-color`. */
  back: RgbaTuple
  /** Its `color`. */
  front: RgbaTuple
}

/** Read any CSS color, `oklch` included, by drawing one pixel with it. */
function resolveCssColorToRgba(cssColor: string): RgbaTuple {
  const probe = document.createElement('canvas')
  probe.width = 1
  probe.height = 1
  const ctx = probe.getContext('2d')
  if (!ctx) {
    return [0.5, 0.5, 0.5, 1]
  }
  ctx.fillStyle = cssColor
  ctx.fillRect(0, 0, 1, 1)
  const pixels = ctx.getImageData(0, 0, 1, 1).data
  return [
    (pixels[0] ?? 0) / 255,
    (pixels[1] ?? 0) / 255,
    (pixels[2] ?? 0) / 255,
    (pixels[3] ?? 255) / 255,
  ]
}

/** Read the background and text color of an element. */
export function readElementColors(element: HTMLElement): ElementColorPair {
  const styles = getComputedStyle(element)
  return {
    back: resolveCssColorToRgba(styles.backgroundColor),
    front: resolveCssColorToRgba(styles.color),
  }
}

/** Read a color token such as `--accent` as `#rrggbb`. */
export function readHexColor(element: HTMLElement, token: string): string {
  const probe = document.createElement('span')
  probe.style.color = `var(${token})`
  element.append(probe)
  const channels = resolveCssColorToRgba(getComputedStyle(probe).color).slice(0, 3)
  probe.remove()
  const digits = channels.map((value) =>
    Math.round(value * 255)
      .toString(16)
      .padStart(2, '0'),
  )
  return `#${digits.join('')}`
}
