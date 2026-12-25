export default defineAppConfig({
  demo: {
    /** Pause between a finished phrase and the next one. */
    nextPhraseDelayMs: 1400,
  },
  story: {
    /**
     * A story with more words is split into parts of about this size, with a rest between
     * them.
     */
    maxPartWords: 120,
    /** Times a missed word must be typed without help to leave the list. */
    typingsToClearSkip: 3,
    /** Number of sentences in one round on the words page. */
    wordsPerRound: 10,
    /** Numbers of sentences the person can pick for custom practice. */
    customSentenceCounts: [5, 10, 15, 20, 30, 50],
  },
  sync: {
    /**
     * Maximum number of paired groups. Each keeps a relay connection open, and the relay
     * limits those.
     */
    maxSecrets: 6,
  },
  typing: {
    /**
     * Which words stay visible when a sentence does not fit the screen. Widths are in pixels.
     */
    wordWindow: { ahead: 2, earlierWidth: 112, laterWidth: 60 },
    /** Tiles that slide and resize when an alternative adds or removes words. */
    tileMorph: {
      duration: 220,
      ease: 'out(4)',
      enterFrom: { opacity: 1 },
      swapAt: { opacity: 1 },
    },
  },
})
