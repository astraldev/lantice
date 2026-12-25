import { colordx } from '@colordx/core'

/** Red, green, blue and alpha from 0 to 1, as WebGL expects them. */
type RgbaTuple = [number, number, number, number]

/** Colors of an element. */
interface ElementColorPair {
  /** The `background-color`. */
  back: RgbaTuple
  /** The `color`. */
  front: RgbaTuple
}

function toRgbaTuple(cssColor: string): RgbaTuple {
  const { r, g, b, alpha } = colordx(cssColor).toRgb()
  return [r / 255, g / 255, b / 255, alpha]
}

/** Read the background and text color of an element. */
export function readElementColors(element: HTMLElement): ElementColorPair {
  const styles = getComputedStyle(element)
  return { back: toRgbaTuple(styles.backgroundColor), front: toRgbaTuple(styles.color) }
}

/** Read a color token such as `--accent` as `#rrggbb`. */
export function readHexColor(element: HTMLElement, token: string): string {
  // Only a used color resolves `var()` and `light-dark()`, so the token is set on an element.
  const probe = document.createElement('span')
  probe.style.color = `var(${token})`
  element.append(probe)
  const { color } = getComputedStyle(probe)
  probe.remove()
  return colordx(color).toHex()
}
