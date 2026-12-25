export default defineAppConfig({
  demo: {
    /** Time to enjoy a finished phrase before the next one. */
    nextPhraseDelayMs: 1400,
  },
  story: {
    /** A longer story pauses between parts of about this many words. */
    maxPartWords: 120,
    /** A skipped word leaves the list once it is typed in full this many times. */
    typingsToClearSkip: 3,
  },
  typing: {
    /** Used only when a sentence does not fit the screen. Widths are in pixels. */
    wordWindow: { ahead: 2, earlierWidth: 112, laterWidth: 60 },
    /** Word boxes of a new sentence, coming in one after another. */
    tileEntrance: { durationMs: 680, staggerMs: 80, rise: 12, scale: 0.98 },
    /** Word boxes of a finished sentence, going out from the last one to the first, and then a rest. */
    tileExit: { durationMs: 180, spreadMs: 120, drop: 12, restMs: 60 },
    /** Slide and resize of word boxes when an alternative splits or joins them. */
    tileMorph: { durationMs: 220, ease: 'out(4)' },
  },
})
