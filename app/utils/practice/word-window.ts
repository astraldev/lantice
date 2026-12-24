interface WordWindowOptions {
  /** Position of the word being typed. */
  active: number
  /** Width of each word box, in pixels. */
  widths: number[]
  /** Show every word before the active one. */
  showsEarlier: boolean
  room: {
    /** Width of a line. */
    width: number
    /** Lines that fit on the screen. */
    lines: number
    /** Space between two boxes. */
    gap: number
  }
  sizes: {
    /** Words kept in view after the active one. */
    ahead: number
    /** Width of the button that stands in for earlier words. */
    earlierWidth: number
    /** Width of the count that stands in for later words. */
    laterWidth: number
  }
}

/**
 * Positions of the words to show, from `start` up to but not including `end`. Words are left out only
 * when the sentence does not fit, and then as few as possible.
 */
export function readWordWindow(options: WordWindowOptions) {
  const { active, widths, room, sizes } = options
  const { length } = widths

  function fits(start: number, end: number): boolean {
    const boxes = [
      ...(start > 0 ? [sizes.earlierWidth] : []),
      ...widths.slice(start, end),
      ...(end < length ? [sizes.laterWidth] : []),
    ]
    return countLines(boxes, room) <= room.lines
  }

  if (fits(0, length)) {
    return { start: 0, end: length }
  }

  let start = 0
  let end = Math.min(active + 1 + sizes.ahead, length)
  while (start < active && !fits(start, end)) {
    start += 1
  }
  while (end > active + 1 && !fits(start, end)) {
    end -= 1
  }
  while (end < length && fits(start, end + 1)) {
    end += 1
  }
  return { start: options.showsEarlier ? 0 : start, end }
}

function countLines(boxes: number[], room: WordWindowOptions['room']): number {
  let lines = 1
  let used = 0
  for (const width of boxes) {
    if (used > 0 && used + room.gap + width > room.width) {
      lines += 1
      used = width
    } else {
      used += (used > 0 ? room.gap : 0) + width
    }
  }
  return lines
}
