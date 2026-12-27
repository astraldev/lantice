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
    /** Times to type a missed word without help, in a row, before it leaves the list. */
    typingsToClear: 3,
    /** Size of one round on the words page. */
    wordRound: {
      wordCount: 3,
      /** Most sentences at the start. A missed word comes back, which adds one or two. */
      sentenceCount: 8,
      sentencesPerWord: 3,
      /** Words to type around a word whose only sentence comes back. */
      wordsBefore: 3,
      wordsAfter: 2,
    },
    /** Numbers of sentences the person can pick for custom practice. */
    customSentenceCounts: [5, 10, 15, 20, 30, 50],
  },
  profile: {
    /** Words to practice that show before the person opens the whole list. */
    previewWordCount: 12,
    /** A list with more words than this can be searched. */
    searchableWordCount: 12,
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
