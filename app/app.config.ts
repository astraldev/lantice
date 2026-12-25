export default defineAppConfig({
  demo: {
    /** Time to enjoy a finished phrase before the next one. */
    nextPhraseDelayMs: 1400,
  },
  story: {
    /** Words of a part. A longer story is split at sentence ends, so a sitting stays short. */
    partMaxWords: 120,
    /** Highest level whose preview lists the words that finished stories have not used. */
    newWordsUpToLevel: 'A1',
    /** Most new words a preview lists, in the order the story uses them. */
    newWordsShown: 12,
    /** Times a skipped word is typed in full, after its last skip, before it leaves the list. */
    typedToPractice: 3,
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
