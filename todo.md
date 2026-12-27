# To do

## Next

- [ ] Sentence of the day on the home page, for people who have finished the story there. Everyone else
      still gets the story.
- [ ] Make one word chip and one word dialog. `WordTile.vue` in the typing canvas already draws a
      word in each state (completed, skipped, given, active, pending) on the `word-box` utility, and a
      finished tile opens `DictionaryWordDialog` in place. Split it into a word chip for the word, its
      state and its gloss, and let the typing tile add the caret and the letter slots on top. Use the
      chip for `WordChipList.vue` (in `components/dictionary`, with classes of its own), the
      dictionary's `WordList.vue` buttons and the highlights in `StoryReview.vue`. Every chip opens
      the one dialog where the person is, with a link to the dictionary page for more. The dictionary page's `DictionaryEntryDialog` folds into it. Today a
      chip on the profile or the story summary links to `/dictionary` and leaves the page.
- [ ] Add a button on the profile that opens story history: each story done, which way it was
      typed, and when. The data is already saved: every story's progress is a record in the
      `sessions` store in IndexedDB, with `updatedAtMs`, read through `usePracticeHistoryStore`.
      No screen lists it yet.
- [ ] Skip English function words when finding the word an English word translates. `meanings.ts`
      matched "the" to French "a", because the dictionary's first sense of "a" reads "The first letter
      of the French alphabet". English has no stop words, since `findLanguageRules` gives it the empty
      default (see the Tokenizer section).
- [ ] Cut the privacy and terms pages in `content/legal` to the facts a reader acts on: what leaves
      the browser, who receives it, how long it is kept and how to delete it, then the licences and
      limits. They hold 775 and 600 words today. They explain how things work, repeat reassurances
      such as "None of this is sent to our server", and copy the credits from the README. Check the
      rest of the app's copy for the same habit of explaining and reassuring in place of stating.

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

## Data stores

The `architecture` skill says where each kind of data is saved. Some code is older than that rule.

- [ ] Move the data that breaks the rule. `waiting-words` and `unsaved-progress` are personal data
      in local storage. Nine Pinia stores hold only unpersisted state: `typing`, the four in
      `practice/stores/session`, `dialogs`, `meanings`, `word-panel` and `saved-changes`.
- [ ] Give each shape in local storage a version. The course, the practice settings, the effects
      switch, `demo-places`, `paired-devices`, `waiting-words` and `unsaved-progress` have none.
- [ ] Let export, reset and delete read the structure instead of naming stores by hand.
      `discardUnsaved` in `profile.ts` clears `waiting-words` and `unsaved-progress` one by one.

## Source and target language

The code names English in many places where `AGENTS.md` asks for a role. A fork should change the
source language in one place.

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
