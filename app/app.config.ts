export default defineAppConfig({
  demo: {
    /** Time to enjoy a finished phrase before the next one. */
    nextPhraseDelayMs: 1400,
  },
  typing: {
    /** Words shown around the active one, so a long sentence stays short. */
    wordWindow: {
      /** Words shown before the active one. */
      before: 3,
      /** Words shown after the active one. */
      after: 6,
    },
    /** Slide and resize of word boxes when an alternative splits or joins them. */
    tileMorph: {
      /** Length of the slide. */
      durationMs: 220,
      /** anime.js easing of the slide. */
      ease: 'out(4)',
    },
  },
})
