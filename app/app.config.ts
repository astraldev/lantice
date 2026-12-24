export default defineAppConfig({
  demo: {
    /** Time to enjoy a finished phrase before the next one. */
    nextPhraseDelayMs: 1400,
  },
  typing: {
    /** Words shown around the active one, in sentences wider than `wholeWidth` letters. */
    wordWindow: { before: 1, after: 2, wholeWidth: 72, buttonWidth: 15 },
    /** Word boxes of a new sentence, coming in one after another. */
    tileEntrance: { durationMs: 260, staggerMs: 40, rise: 8 },
    /** Slide and resize of word boxes when an alternative splits or joins them. */
    tileMorph: { durationMs: 220, ease: 'out(4)' },
  },
})
