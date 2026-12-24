export default defineAppConfig({
  demo: {
    /** Time to enjoy a finished phrase before the next one. */
    nextPhraseDelayMs: 1400,
  },
  typing: {
    /** Words shown around the active one. */
    wordWindow: { before: 3, after: 6 },
    /** Slide and resize of word boxes when an alternative splits or joins them. */
    tileMorph: { durationMs: 220, ease: 'out(4)' },
  },
})
