/** Normalized RGBA color channels in the `[0, 1]` range for WebGL uniforms. */
export type RgbaTuple = [number, number, number, number]

/** Resolved background and foreground RGBA colors read from a DOM element. */
export interface ElementColorPair {
  /** Computed CSS `background-color` as normalized RGBA. */
  back: RgbaTuple
  /** Computed CSS `color` as normalized RGBA. */
  front: RgbaTuple
}

// Rasterize any CSS color string (including oklch) into normalized sRGB RGBA via a 1x1 canvas.
/** Convert a CSS color value into a normalized RGBA tuple for WebGL shader uniforms. */
export function resolveCssColorToRgba(cssColor: string): RgbaTuple {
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

/** Read an element's computed background and text colors as normalized RGBA tuples. */
export function readElementColors(element: HTMLElement): ElementColorPair {
  const styles = getComputedStyle(element)
  return {
    back: resolveCssColorToRgba(styles.backgroundColor),
    front: resolveCssColorToRgba(styles.color),
  }
}

/** Resolve a color token such as `--accent` inside an element to `#rrggbb`. */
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
