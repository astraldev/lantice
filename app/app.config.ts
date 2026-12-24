export default defineAppConfig({
  demo: {
    /** Time to enjoy a finished phrase before the next one. */
    nextPhraseDelayMs: 1400,
  },
  typing: {
    /** Words shown before and after the active one, so a long sentence stays short. */
    wordWindow: { before: 3, after: 6 },
    /** Slide and resize of word boxes when an alternative splits or joins them. */
    tileMorph: { durationMs: 220, ease: 'out(4)' },
    /** Longest story sentence, in characters, that keeps the picture beside it on a phone. */
    pictureUpToChars: 140,
    /** Phone progress ring: circle radius, and the arc of each dithered step at its end. */
    ring: { radius: 11, ditherStep: 5 },
  },
})
