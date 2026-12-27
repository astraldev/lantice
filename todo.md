# To do

## Next

- [ ] Sentence of the day on the home page, for people who have finished the story there. Everyone else
      still gets the story.
- [ ] Show the update prompt when `/offline/stories` fails. After a deploy, the new page runs under
      the old service worker until the new one has downloaded every precached file, about 4 MB.
      The old worker has no `/offline/stories` route, the request reaches the server and gets a 404,
      and `OfflineRow.vue` drops the error, so the Offline stories dialog stays on "Getting offline
      stories ready". `waitForWorker` in `useOfflineStories.ts` also waits forever when no worker
      controls the page, such as after a hard reload.
- [ ] Add version skew to the `architecture` skill. Parts of Lantice update at different times on
      one device, so a page can meet a side that is older or newer than itself. Each place where two
      parts share a shape says which version it speaks, and the reader migrates the data or offers the
      update when they differ. It never fails silently, and the update prompt opens for this reason
      wherever it happens. The places today:
      - The page and the service worker: routes such as `/offline/stories` and the precached files.
      - The page and the server: a page left open for days calls `/api/dictionary`, `/api/corpus` and
        `/api/reports` after a deploy may have changed them.
      - The page and data saved in the browser: IndexedDB has a schema version, but local storage has
        none. `waiting-words` keeps whole texts, and `words.ts` filters out English words that version 1
        saved.
      - The page and story files saved offline: a corpus rebuild changes their fields while saved copies
        keep the old ones.
      - Two paired devices: a profile snapshot carries no version. `profile-schema.ts` drops fields it does
        not know and rejects a language code it does not know, so a device on an older version can lose
        new fields or stop syncing.

## Stories

Translate found books only, line by line. The `story-corpus` skill says how. English books picked for
B2, by number in asp-source: 0299, 0092, 0254, 0289, 0170, 0195, 0168.

- [ ] Arabic B2: 5 of 10 stories
- [ ] German B2: 9 of 10
- [ ] Spanish B2: 9 of 10
- [ ] French B2: 9 of 10
- [ ] Japanese B2: 7 of 10
- [ ] Russian B2: 3 of 10
- [ ] Write alternative answers for the stories translated here. Arabic, German, Japanese and Norwegian
      accept nothing extra yet. French, Spanish and Russian have a few synonyms.

## Source and target language

Lantice is a shell: a speaker of the source language practices a target language. Here the source
language is English. Code names the role, never the language, so a fork changes the source language
in one place.

- [ ] Add a "What Lantice is" section at the top of `AGENTS.md`. Typing either side is practice, of
      writing or of reading. The source language is the person's own, never practiced or saved as a
      word to practice. Code names roles such as `sourceLanguage` and `targetWord`, not `english`.
- [ ] Read the source language from one setting. 12 files import `ENGLISH` from
      `shared/data/languages.ts` directly, and the directions are the literals `from-english` and
      `to-english`, with `to=en` in story addresses.
- [ ] Rename the missed-word lookup by role: `useWaitingWords` and its store to `usePendingLookups`,
      `MissedWord` to `PendingLookup`, `isEnglish` in `word-recorder.ts` and `word-panel.ts` to
      `isTypingSource`, and `findPracticedToken` and `findNamedWord` in `meanings.ts` to
      `findTranslatedToken` and `findTokenByMeaning`. The old `waiting-words` storage key is read
      once, so words already waiting are kept.
- [ ] Reword the test titles in `tests/behavior/practice/missed-words.test.ts` and the
      `waiting-words` row of the `architecture` skill by role, not by language.

## Tokenizer

The tokenizer in `shared/utils/tokenizer` breaks the `code-writing` rules on parallel maps, made-up
defaults, one source of truth, matching by position, one concern per file and word lists. Each step
gets a design walked through before it is built, with tests written first.

- [ ] Move the word rules of each language into its entry in `shared/data/languages.ts`, English
      included. A language then has one table, and a language without rules fails the typecheck. Today
      Norwegian and English get empty rules from `findLanguageRules` without an error.
- [ ] Normalize apostrophes and marks in one shared function. The tokenizer, `gloss-lookup.ts`, the
      server's `spelling.ts` and `meanings.ts` each do it now, and `meanings.ts` splits English words
      with its own regex instead of the tokenizer.
- [ ] Split the English sentence at build time and store its words in the story file, with their
      extensions on each word, like the translated side. `orient-story.ts` splits it in the browser
      today, and `sourceExt` points at words by position, so a tokenizer change without a corpus
      rebuild moves English alternatives onto the wrong words. Story files grow, by an amount not
      measured yet.
- [ ] Move glosses out of `SentenceTokenizer` into a build step in `scripts/corpus`. The tokenizer then
      only splits words, and build-only code stops shipping to the browser.
- [ ] Compare the hand-typed stop words with a maintained list such as `stopwords-iso`, licence not
      checked yet. A hand list stays only where the package list is too wide, with its source noted.
- [ ] Group the punctuation constants of `TokenList` in one documented object, and replace its three
      flags (`leading`, `pending`, `touchesWord`) with a second pass over the pieces of a sentence.
- [ ] Rebuild the corpus locally once English words are stored.

## Other

- [ ] Write a code-writing guide for scripts.
