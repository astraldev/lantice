# To do

## Next

- [ ] Sentence of the day on the home page, for people who have finished the story there. Everyone else
      still gets the story.
- [ ] Add a button on the profile that opens story history: each story done, which way it was
      typed, and when. The data is already saved: every story's progress is a record in the
      `sessions` store in IndexedDB, with `updatedAtMs`, read through `usePracticeHistoryStore`.
      No screen lists it yet.
- [ ] Link the English words of the other stories too. French, Spanish and Arabic stories name the word
      each English word translates (`scripts/word-links.ts`). Since 1.7.2 an English word with no link
      is not paired, listed or saved, because the dictionary could only guess. German, Japanese,
      Norwegian and Russian are not in word-graph yet, and it finds only 19% of the words in Arabic,
      because `ال` and `و` are joined to the word.
- [ ] Refresh downloaded stories when a new version of the stories ships. The service worker serves
      `/corpus/` stale-while-revalidate from the same cache that offline stories are saved in, so
      the first open of a story after an update uses the old copy, and only the next open gets the
      new one. `saveLevel` adds missing files only, so saving again changes nothing. On 1.6.1 with
      French saved, "says Marie" and "responds Marie" were refused although the live story accepts
      both, which this explains (not confirmed on the phone). Refresh the saved files whose ETag
      changed when a new worker starts, or use network first with a short timeout for stories.
- [ ] When the English side was typed, mark in each French line of "Your story" the words that the
      skipped English words translate. `StoryReview.vue` marks only the typed line and prints the
      other as plain text. `StorySummary.vue` already looks up those words for the word chips with
      `findPracticeWord`, and `findPracticedToken` gives each one's position, so the line can be drawn
      from its tokens. A word the lookup misses stays unmarked.
- [ ] Cut the privacy and terms pages in `content/legal` to the facts a reader acts on: what leaves
      the browser, who receives it, how long it is kept and how to delete it, then the licences and
      limits. They hold 775 and 600 words today. They explain how things work, repeat reassurances
      such as "None of this is sent to our server", and copy the credits from the README. Check the
      rest of the app's copy for the same habit of explaining and reassuring in place of stating.
- [ ] Delete the waiting-words queue: `useWaitingWords`, the `waiting-words` store, its call in `app.vue`,
      its line in `discardUnsaved` and its row in the `architecture` skill. Since 1.7.2 a missed English
      word is matched by its story's link alone, so nothing waits for the dictionary, and the `try` in
      `saveWaitingWords` can no longer fail. Save the words still waiting in a browser once, then remove
      the `waiting-words` key.
- [ ] Tell apart the words that 1.7.2 cleared. Its database upgrade clears the English meaning of each
      saved word that appears in its own saved sentence, which marks a word missed in English. A word of
      the practiced language spelled like an English word of its sentence, such as French "a", loses its
      meaning too. A new miss brings it back, but saving the direction with each word would avoid this.
- [ ] Keep each sentence's origin from load to the end. `index` is documented as the place in the story,
      but keys and lookups read it as the place in the round, so three places renumber it by hand:
      `custom.vue`, the end of `buildWordRound` and `add` in the typing store. That erases which story
      and sentence it was. Give each sentence `{ storyId, index }` that nothing rewrites, and take the
      place in the round from the typing core alone. Then the flag works in custom and word rounds, and
      missed and waiting words keep their story sentence instead of matching by text.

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
- [ ] Let a story list wordings it accepts in every sentence, as word hints. Alternatives are
      written for one spot in one sentence, so a fair wording nobody wrote there is marked wrong. In "Les
      sentiments" (`fr-gasp-0030-feelings`), sentence 2 wants "I feel happy when my granny…", and "I am
      happy" and "I'm happy" are refused, though "Je suis contente" says both. A hint such as
      `feel = am, 'm` for the whole story would cover every sentence of it.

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
- [ ] Add a rule to the code-writing skill, in `code.md` under "Types the compiler can check": A field
      that means two things is right for only one of them. `toy.position` is the toy's place in the
      catalogue, and the basket reuses it as the place in the basket, so every list that holds toys
      renumbers it, and a review opens for the wrong toy when one list forgets. **What does each field
      mean, and does every reader and writer take it the same way?** A field keeps the meaning its type
      gives it for the life of the value. A second meaning gets its own field, or is worked out where
      it lives, such as a position from the list itself. Code that copies a value into a new list never
      rewrites the fields that say where it came from.
