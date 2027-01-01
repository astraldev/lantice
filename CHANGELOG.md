# Changelog

## 1.8.0 (1 Jan 2027)

[compare changes](https://github.com/astraldev/lantice/compare/4b799c4...4b0012a)

### Features

- **sounds:** Play the sentence sounds at half volume, up from 12% ([4b0012a](https://github.com/astraldev/lantice/commit/4b0012a))

### Fixes

- **dictionary:** List a letter's words in two columns again ([69455be](https://github.com/astraldev/lantice/commit/69455be))
  - The dictionary page shows its words as two columns of plain rows, as before 1.7.0. Words still open in place everywhere else.

## 1.7.2 (1 Jan 2027)

[compare changes](https://github.com/astraldev/lantice/compare/1f332cc...576b28b)

### Fixes

- **practice:** Pair an English word only with the word its story links ([e7d4bdb](https://github.com/astraldev/lantice/commit/e7d4bdb))
  - An English word with no link is left out of the words to practice, and opens itself when tapped.
- **profile:** Clear the English meanings that older versions guessed ([576b28b](https://github.com/astraldev/lantice/commit/576b28b))

## 1.7.1 (1 Jan 2027)

[compare changes](https://github.com/astraldev/lantice/compare/da8b451...17a76d2)

The first version to go live with the changes of 1.7.0, which a test stopped.

### Tests

- **practice:** Look up English words in a German story ([17a76d2](https://github.com/astraldev/lantice/commit/17a76d2))

## 1.7.0 (1 Jan 2027)

[compare changes](https://github.com/astraldev/lantice/compare/7561b18...c05e50d)

### Features

- **corpus:** Store which word each English word translates ([d31d312](https://github.com/astraldev/lantice/commit/d31d312))
  - A tapped English word opens its translation right away in French, Spanish and Arabic stories.
  - "Infant Joy" accepts modern English, "I like to read" accepts "occupied" for "busy", and "Une rencontre au café" accepts "Time passes quickly".
- **dictionary:** Open every word in place, with one chip and one dialog ([fe35b75](https://github.com/astraldev/lantice/commit/fe35b75))
  - Words look the same while typing, on the profile, after a story and in the dictionary.
  - A word opens without leaving the page, and a skipped word in "Your story" can be opened too.
  - Skipped words are yellow, and a word that Show letter filled in completely counts as skipped.
- **practice:** Ring a bell for a finished sentence ([b6bf19a](https://github.com/astraldev/lantice/commit/b6bf19a))
- **settings:** Sort settings into sections, and add colors, sounds and install ([c05e50d](https://github.com/astraldev/lantice/commit/c05e50d))
  - The app can be red, blue or purple.
  - The sound after a sentence can be a bell, a marimba, a soft note or off.
  - The Install button always shows, and explains where to install the app when the browser does not open its own window.
  - The name, the other details and deleting the profile are on the profile page.

### Refactors

- **ui:** Run the dither on nanime's timer ([6da4bc1](https://github.com/astraldev/lantice/commit/6da4bc1))

## 1.6.1 (27 Dec 2026)

[compare changes](https://github.com/astraldev/lantice/compare/d577838...63392bc)

### Features

- **profile:** Show the number of words to practice in their title ([63392bc](https://github.com/astraldev/lantice/commit/63392bc))

## 1.6.0 (27 Dec 2026)

[compare changes](https://github.com/astraldev/lantice/compare/39af9f9...89b49a1)

### Features

- **practice:** Count known words, and practice missed ones in rounds ([6e66efd](https://github.com/astraldev/lantice/commit/6e66efd))
  - A word typed without help counts as known, in stories, custom practice and rounds.
  - A round asks for three missed words in several sentences, and a word missed again comes back at the end.
  - A known word is practiced again only after its second miss.
  - Showing a few letters no longer sends a word to practice. Half of them, or the first three, does.
- **profile:** Show known words, and words to practice by language ([89b49a1](https://github.com/astraldev/lantice/commit/89b49a1))
  - Each language shows how many words are known, and opens a list that can be searched.
  - A language picker beside the words to practice switches the whole app to that language.
  - The profile is shorter on phones, and each statistic stays on one line.
- **corpus:** Keep up to five sentences for each word ([05c6247](https://github.com/astraldev/lantice/commit/05c6247))

### Fixes

- **offline:** Keep the offline stories dialog from getting stuck ([d609d7e](https://github.com/astraldev/lantice/commit/d609d7e))
- **profile:** Delete progress that is not saved yet with the profile ([c5eee11](https://github.com/astraldev/lantice/commit/c5eee11))

## 1.5.2 (26 Dec 2026)

[compare changes](https://github.com/astraldev/lantice/compare/1167051...9eb6545)

### Features

- **course:** Change language and level from anywhere ([8c74b6a](https://github.com/astraldev/lantice/commit/8c74b6a))
  - The header and the phone menu have a language picker.
  - Change level and the settings of a story have pages of their own, and lead back to the stories.
  - A link to a story in another language asks before it opens.
  - An open story stays open when the language changes, and the change can be undone.

### Fixes

- **offline:** Let the service worker own saved stories ([ca7d9e0](https://github.com/astraldev/lantice/commit/ca7d9e0))
  - Story counts and word lists show without a connection.
  - A download that stops halfway keeps the stories it saved.
  - Removing the language a person practices keeps the level they are on.
- **practice:** Keep missed English words until they are looked up ([e8a53cb](https://github.com/astraldev/lantice/commit/e8a53cb))
- **ui:** Draw the dither on a page opened by a link ([20e4b72](https://github.com/astraldev/lantice/commit/20e4b72))
- **ui:** Even out the space around the language picker ([9eb6545](https://github.com/astraldev/lantice/commit/9eb6545))

## 1.5.1 (26 Dec 2026)

[compare changes](https://github.com/astraldev/lantice/compare/bfcd183...d0aa19c)

### Features

- **settings:** Download a whole language for offline practice ([d0aa19c](https://github.com/astraldev/lantice/commit/d0aa19c))
  - Each language has a download button, and a bin once all its stories are saved.
  - A ring counts the saved stories, and a dropped download goes on where it stopped.

## 1.5.0 (26 Dec 2026)

[compare changes](https://github.com/astraldev/lantice/compare/59d298c...2160fa5)

### Features

- **practice:** Read a whole story without typing it ([64b882f](https://github.com/astraldev/lantice/commit/64b882f))
  - A tap on a sentence shows its English, and one button shows the English of all of them.
  - An Arabic title keeps its punctuation at the correct end.
- **stories:** Open a story in place on phones ([2160fa5](https://github.com/astraldev/lantice/commit/2160fa5))
  - A tapped story opens in the list with its buttons, and the page moves to the next story by itself.
  - Coming back to the Stories page opens the story that was picked.
  - Custom practice is a card of its own.

## 1.4.2 (26 Dec 2026)

[compare changes](https://github.com/astraldev/lantice/compare/c7cbc9f...85acc4c)

### Fixes

- **app:** Open the installed app without a light flash ([565c417](https://github.com/astraldev/lantice/commit/565c417))
  - The app icon is dark, with a red dither over its lower part.
- **ui:** Give pages and the sidebar more room at the sides ([85acc4c](https://github.com/astraldev/lantice/commit/85acc4c))

## 1.4.1 (25 Dec 2026)

[compare changes](https://github.com/astraldev/lantice/compare/64577d9...da183ae)

### Features

- **practice:** Show the settings of a story before it starts ([da183ae](https://github.com/astraldev/lantice/commit/da183ae))
  - Tapping the selected story on the Stories page starts it.
  - Following a story in custom practice stays within one story, and amounts that no story can fill are disabled.
  - The dither on a selected card is wider.

### Fixes

- **practice:** Forget the place of a restarted story ([1b77ffa](https://github.com/astraldev/lantice/commit/1b77ffa))
  - A keyboard suggestion replaces a mistyped word and leaves no letters in the next one.
- **typing:** Keep the words still while typing ([4ce827e](https://github.com/astraldev/lantice/commit/4ce827e))
  - On phones the words on the home page stay above the keyboard, without an empty row.
  - The Space hint shows only with a physical keyboard.

## 1.4.0 (25 Dec 2026)

[compare changes](https://github.com/astraldev/lantice/compare/af6e82f...adbe1c3)

### Features

- **practice:** Add custom practice with 5 to 50 sentences ([adbe1c3](https://github.com/astraldev/lantice/commit/adbe1c3))
  - The onboarding asks for a story or custom practice after the level.
  - Sentences are mixed from the stories of the level, or follow a random story in order.
  - The Stories page opens the setup from a button beside Start story.

## 1.3.3 (25 Dec 2026)

[compare changes](https://github.com/astraldev/lantice/compare/ea2f9f0...beed0e9)

### Fixes

- **profile:** Keep progress when the page is closed right after typing ([c7f5a34](https://github.com/astraldev/lantice/commit/c7f5a34))
  - Progress goes to local storage at once, and to the database from there.
  - A reset is one write, so it happens fully or not at all.
  - The reset and delete dialogs stay open until the change is saved.
- **corpus:** Keep a closing German quote in its own sentence ([beed0e9](https://github.com/astraldev/lantice/commit/beed0e9))
  - Fixes 15 sentences in 12 German stories. A changed story that was not finished starts over.

## 1.3.2 (25 Dec 2026)

[compare changes](https://github.com/astraldev/lantice/compare/64fbc88...c6d66f6)

### Features

- **share:** Share a finished story later, with a link to it ([c6d66f6](https://github.com/astraldev/lantice/commit/c6d66f6))
  - Finished stories in the profile have a Share button.
  - A shared picture comes with a line of text and a link that opens the story.
  - Share is beside Next story again on the finished screen.

## 1.3.1 (25 Dec 2026)

[compare changes](https://github.com/astraldev/lantice/compare/b6eb4d6...1fed519)

### Features

- **share:** Add a Christmas theme ([1fed519](https://github.com/astraldev/lantice/commit/1fed519))
  - Snowflakes on dark green, with a red and gold drawing.

### Fixes

- **share:** Keep the colors of a shared picture on a dark page ([2b540bf](https://github.com/astraldev/lantice/commit/2b540bf))
  - Each theme names its own colors. Yellow and Paper took theirs from the page, so yellow had pale text and Paper turned dark on a phone in dark mode.

## 1.3.0 (25 Dec 2026)

[compare changes](https://github.com/astraldev/lantice/compare/6b675cb...3c3a670)

### Features

- **corpus:** Add Russian, and at least ten stories at every level up to B1 ([a0978cf](https://github.com/astraldev/lantice/commit/a0978cf))
  - Russian is the seventh language.
  - Picture books from Global Storybooks and two poems are translated here, from published English.
  - The new stories accept English contractions, both word orders after a quote, and some synonyms.
  - The build is split into sources, stories and output, and each source checks its own settings.
  - Word types and corpus data live together in `shared`.
- **practice:** Practice missed words as gaps in story sentences ([7673ede](https://github.com/astraldev/lantice/commit/7673ede))
  - A page of its own shows each word as a gap in a sentence from a story. The profile opens it.
  - A word that needed at least half of its letters shown counts as missed too.
  - The profile shows how many words were typed without help in each language.
- **settings:** Show the timer as a normal setting ([1529bbf](https://github.com/astraldev/lantice/commit/1529bbf))
  - It is a switch below Effects and in the pause dialog, and a checkbox before the first story.
  - Onboarding starts at the language for someone who gave their details before.
  - The reset, the privacy page and the terms name the words to practice.
- **home:** Tell a story in 25 phrases that keeps its place ([3fae99e](https://github.com/astraldev/lantice/commit/3fae99e))
  - The place is saved for each language on this device, and Start over goes back to the start.
  - An info button names the author of the book.
  - Show next letter moves on from a word that is already full.

### Fixes

- **dictionary:** Find the meaning of inflected Russian words ([f28e864](https://github.com/astraldev/lantice/commit/f28e864))
  - The dictionary writes base forms with a stress mark, which the address of a page does not have.
  - The server uses es-toolkit, and the report route writes its own log line.
- **ui:** Mark selected cards with the moving dither, and steady the installed app ([b8a8b6d](https://github.com/astraldev/lantice/commit/b8a8b6d))
  - Every choice card draws the moving dither when it is selected. A selected story circle is solid.
  - The headers and the navigation bar of the installed app fit its theme and its screen.
  - The Stories and Dictionary pages keep their height while a phone hides its address bar.
  - A shared picture shows zeros too.

### Refactors

- **app:** Build practice as a small core with extensions ([2a64a1f](https://github.com/astraldev/lantice/commit/2a64a1f))
  - The typing rules are plain code in `practice/core`. The typing store runs them and tells the extensions what happened.
  - Stores only hold state, and all settings are in one store.
  - A story longer than 120 words stops between its parts, to go on or to stop there.
  - A skipped English word saves the French word that it translates.
  - A word leaves the words to practice after it is typed without help 3 times.
  - Progress is saved once for each word, not after each letter.
  - es-toolkit, VueUse and nanime replace hand-written helpers.

### Documentation

- Describe the practice core, the extensions and the new file layout ([3c3a670](https://github.com/astraldev/lantice/commit/3c3a670))

### Tests

- Keep only integration and behavior tests ([f5bc5ef](https://github.com/astraldev/lantice/commit/f5bc5ef))
  - Unit tests of single functions are gone.
  - Behavior tests act like a person. Pairing uses two real devices, and a page is left by its links.

## 1.2.7 (25 Dec 2026)

[compare changes](https://github.com/astraldev/lantice/compare/826affd...7c109e0)

### Fixes

- **pwa:** Open the installed app in the dark ([7c109e0](https://github.com/astraldev/lantice/commit/7c109e0))
  - The launch screen takes one color for both themes, and is now dark instead of white.
  - The status bar follows the system theme from the first frame.

## 1.2.6 (25 Dec 2026)

[compare changes](https://github.com/astraldev/lantice/compare/78497a4...eec17aa)

### Fixes

- **practice:** Keep a wrong letter in the word until it is deleted ([33bdb3e](https://github.com/astraldev/lantice/commit/33bdb3e))
  - A wrong letter shows struck through, and nothing more can be typed before Backspace.
  - Show letter and the accent buttons replace it.
  - Letters count while an Android keyboard is still composing them.
- **corpus:** Accept respond where reply and answer already count ([eec17aa](https://github.com/astraldev/lantice/commit/eec17aa))

## 1.2.5 (24 Dec 2026)

[compare changes](https://github.com/astraldev/lantice/compare/3448559...56384c1)

### Performance

- **ui:** Draw the moving dots with a third of the work ([490b036](https://github.com/astraldev/lantice/commit/490b036))

### Refactors

- **practice:** Await the exit animation directly ([56384c1](https://github.com/astraldev/lantice/commit/56384c1))

## 1.2.4 (24 Dec 2026)

[compare changes](https://github.com/astraldev/lantice/compare/f69ba86...eebd319)

### Fixes

- **practice:** Open the next story at its top ([e28f21b](https://github.com/astraldev/lantice/commit/e28f21b))

### CI

- List the behavior tests by the path they cover ([eebd319](https://github.com/astraldev/lantice/commit/eebd319))

## 1.2.3 (24 Dec 2026)

[compare changes](https://github.com/astraldev/lantice/compare/bd9f008...4c384dc)

### Features

- **practice:** Move on without a space on touch screens ([9be1013](https://github.com/astraldev/lantice/commit/9be1013))
  - On touch screens a finished word moves on at its last letter. A word that could still grow into a longer answer waits and shows a Space hint.
  - On desktop the tools have no background, with the report button on the right.
  - The picked kind of problem in a report stands out and has a check mark.
  - Continue reading on the profile opens the chosen level, not the latest story.
- **practice:** Fold words only when they do not fit, and calm the end of a sentence ([dc8e573](https://github.com/astraldev/lantice/commit/dc8e573))
  - Skip on the last word of a sentence shows the word, and the button becomes Next.
  - "See previous" and the count of later words show only when a sentence does not fit the screen.
  - Finished words go out first, and the next ones come in after a short rest.
  - A sentence or story with at least 60% of its words typed gets a little confetti.
  - Leaving the tab no longer opens the pause dialog over another dialog.
- **ui:** Bring pages and onboarding steps in on one timeline ([4c384dc](https://github.com/astraldev/lantice/commit/4c384dc))
  - Picking a level goes to the next onboarding step.
  - Cards change color when pressed and keep their size.

### Fixes

- **corpus:** Rebuild the stories with whole quotes ([4703b78](https://github.com/astraldev/lantice/commit/4703b78))
  - Six Arabic lines and two titles no longer start with an exclamation mark.
- **corpus:** Leave out stories with poor translations ([fa866f1](https://github.com/astraldev/lantice/commit/fa866f1))
  - Removed 69 stories with wrong, missing or loose sentences, most of them Arabic and Japanese.

### Refactors

- **corpus:** Read the story sources from a manifest ([5d45f9f](https://github.com/astraldev/lantice/commit/5d45f9f))

### Documentation

- Describe screenshots and films with Playwright's command line ([05388d5](https://github.com/astraldev/lantice/commit/05388d5))

### Tests

- **dictionary:** Search for a word that is still in a story ([2f81b11](https://github.com/astraldev/lantice/commit/2f81b11))

### Chores

- **types:** Check the scripts with Node types ([32f5ad5](https://github.com/astraldev/lantice/commit/32f5ad5))

## 1.2.2 (24 Dec 2026)

[compare changes](https://github.com/astraldev/lantice/compare/c644e89...9b23469)

### Refactors

- Follow the code-writing rules in the splitter and reports ([10140fa](https://github.com/astraldev/lantice/commit/10140fa))
- **reports:** Follow the updated code-writing rules ([9b23469](https://github.com/astraldev/lantice/commit/9b23469))
  - The report dialog's Send button reads Sending while a report goes out.

### Tests

- Keep the error place in view on a long checkout path ([2ab75e4](https://github.com/astraldev/lantice/commit/2ab75e4))

## 1.2.1 (24 Dec 2026)

[compare changes](https://github.com/astraldev/lantice/compare/d6873e4...8b41b2d)

### Features

- **practice:** Report a problem with a sentence ([8b41b2d](https://github.com/astraldev/lantice/commit/8b41b2d))
  - Added `PracticeReportDialog` and `POST /api/reports`, which writes one `problem-report` line to the Workers log.
  - Added `RecentErrors`, which keeps the page's last errors for a report.

### Fixes

- **corpus:** Split long lines whose sentence counts differ ([280bb94](https://github.com/astraldev/lantice/commit/280bb94))
- **practice:** Keep the footer off the result page and close dialogs with back ([119a0dc](https://github.com/astraldev/lantice/commit/119a0dc))
  - The page fits a phone only while a story is typed, and the footer hides then.
  - Added `useCloseWatcher`, which closes dialogs with Android's back button.
  - Share cards keep their colors under Chrome's dark theme for sites.
  - Filled in `Promise.withResolvers` for Safari before 17.4.

### Documentation

- **changelog:** List every commit and link each release's changes ([d9003fd](https://github.com/astraldev/lantice/commit/d9003fd))

## 1.2.0 (24 Dec 2026)

[compare changes](https://github.com/astraldev/lantice/compare/363b78d...d6873e4)

### Features

- **practice:** Fit phones and accept alternative answers ([9f56eeb](https://github.com/astraldev/lantice/commit/9f56eeb))
  - Added `TokenPoints` and `AnswerRoute`, which accept other wordings from `ext.alternatives`.
  - Added `SentenceSplitter`. Stories with split lines have a new sentence count, so an unfinished one starts over.
  - Added the `compact` variant and `ProgressRing`, which fit the typing screen above an open keyboard.
  - Limited the words on screen to `wordWindow` in `app.config.ts`, with a button for earlier ones.
  - Added `DictionaryEntryDialog`, which opens a word in a dialog on narrow screens.
  - Added `resetProgress` to the account store, and its row in Settings.
- **corpus:** Accept other fair answers in every story ([abb7419](https://github.com/astraldev/lantice/commit/abb7419))

### Fixes

- **corpus:** Remove wrong alternative answers found by proofreading ([82f4607](https://github.com/astraldev/lantice/commit/82f4607))

### Documentation

- **skills:** Cut what the code and other files already say ([8ef5450](https://github.com/astraldev/lantice/commit/8ef5450))
- Keep the changelog with every release ([a160b7b](https://github.com/astraldev/lantice/commit/a160b7b))

### Tests

- Do not rerun every test for a version bump ([b3eb274](https://github.com/astraldev/lantice/commit/b3eb274))

### CI

- Run the slow checks on separate machines ([2418432](https://github.com/astraldev/lantice/commit/2418432))
- Trim comments in the check configs ([125b8ad](https://github.com/astraldev/lantice/commit/125b8ad))
- Let Dependabot open pull requests only every three months ([0254a5d](https://github.com/astraldev/lantice/commit/0254a5d))

## 1.1.3 (24 Dec 2026)

[compare changes](https://github.com/astraldev/lantice/compare/2091f3b...363b78d)

### Fixes

- **home:** Say that stories translate to or from English ([4426500](https://github.com/astraldev/lantice/commit/4426500))

## 1.1.2 (24 Dec 2026)

[compare changes](https://github.com/astraldev/lantice/compare/ce1d70f...2091f3b)

### Features

- **home:** Reword the intro and the three cards ([0bb35f6](https://github.com/astraldev/lantice/commit/0bb35f6))

## 1.1.1 (24 Dec 2026)

[compare changes](https://github.com/astraldev/lantice/compare/5fdeea7...ce1d70f)

### Fixes

- **site:** Never save a file as missing during a deploy ([0abaf61](https://github.com/astraldev/lantice/commit/0abaf61))

### CI

- Let a hotfix skip the slow checks ([4c8bd28](https://github.com/astraldev/lantice/commit/4c8bd28))

## 1.1.0 (24 Dec 2026)

[compare changes](https://github.com/astraldev/lantice/compare/f278e29...5fdeea7)

### Features

- **seo:** Give every page a preview picture and its own description ([c47995d](https://github.com/astraldev/lantice/commit/c47995d))

### Styles

- **site:** Size the header icons from the Tailwind scale ([e5dc200](https://github.com/astraldev/lantice/commit/e5dc200))

## 1.0.2 (24 Dec 2026)

[compare changes](https://github.com/astraldev/lantice/compare/14c5df3...f278e29)

### Fixes

- **deps:** Use the Vue Router version that Nuxt expects ([3759866](https://github.com/astraldev/lantice/commit/3759866))

### CI

- Run only the behavior tests a change can affect ([3acb500](https://github.com/astraldev/lantice/commit/3acb500))
- Skip scripts and hooks when picking behavior tests ([45c42e1](https://github.com/astraldev/lantice/commit/45c42e1))
- Run Lighthouse only before a deploy ([a34cfac](https://github.com/astraldev/lantice/commit/a34cfac))

## 1.0.1 (24 Dec 2026)

[compare changes](https://github.com/astraldev/lantice/compare/8fe1058...14c5df3)

### Fixes

- **site:** Never reload by itself and let the loading logo fill ([e692456](https://github.com/astraldev/lantice/commit/e692456))

### CI

- Run on what changed and deploy only a new version ([0fdee74](https://github.com/astraldev/lantice/commit/0fdee74))

## 1.0.0 (24 Dec 2026)

[compare changes](https://github.com/astraldev/lantice/compare/b163eaf...8fe1058)

### Features

- Scaffold nuxt 4 app, stores, routes, and practice flow ([d02b4b8](https://github.com/astraldev/lantice/commit/d02b4b8))
- **corpus:** Source and organize A1-B2 stories for six languages ([4efc918](https://github.com/astraldev/lantice/commit/4efc918))
- Redesign app, add dictionary and device sync ([c25ebde](https://github.com/astraldev/lantice/commit/c25ebde))
- Split settings, add dither covers, and rework sync and storage ([c6d9824](https://github.com/astraldev/lantice/commit/c6d9824))
- Rebuild the theme, celebrate finished stories, and refine onboarding ([bf085f7](https://github.com/astraldev/lantice/commit/bf085f7))
- Add starter stories and give the finished screen more room ([cd29879](https://github.com/astraldev/lantice/commit/cd29879))
- **sync:** Keep paired devices in sync automatically ([e96a007](https://github.com/astraldev/lantice/commit/e96a007))
- Practice in both directions and turn effects off ([b0c8491](https://github.com/astraldev/lantice/commit/b0c8491))
- **legal:** Write the legal pages in markdown ([c910bd7](https://github.com/astraldev/lantice/commit/c910bd7))
- Add the logo and app icons ([b276e15](https://github.com/astraldev/lantice/commit/b276e15))
- **menu:** Open the phone menu from the right ([f429f2d](https://github.com/astraldev/lantice/commit/f429f2d))
- Stagger short lists and respond to presses ([10ae4ae](https://github.com/astraldev/lantice/commit/10ae4ae))
- Serve every page as a static file on Cloudflare ([9c1455d](https://github.com/astraldev/lantice/commit/9c1455d))
- Rename the app to Lantice and redraw the logo ([3dd78d8](https://github.com/astraldev/lantice/commit/3dd78d8))
- Cover the first page with a loading screen ([9a43b70](https://github.com/astraldev/lantice/commit/9a43b70))
- Share progress as a picture ([42228fc](https://github.com/astraldev/lantice/commit/42228fc))
- Install the app and practice without a connection ([a72317d](https://github.com/astraldev/lantice/commit/a72317d))
- **site:** Show the version, commit and date that are live ([6e35726](https://github.com/astraldev/lantice/commit/6e35726))
- Offer to reload for a new version and to install the app ([e8a7c73](https://github.com/astraldev/lantice/commit/e8a7c73))

### Performance

- **dictionary:** Remember pages without hashing or shared requests ([604f086](https://github.com/astraldev/lantice/commit/604f086))

### Fixes

- Keep saved data and the query out of the first render ([67f703f](https://github.com/astraldev/lantice/commit/67f703f))
- **menu:** Line up the logo and blur the page behind the menu ([af3758c](https://github.com/astraldev/lantice/commit/af3758c))
- **menu:** Lighten the blur behind the menu ([3ba0ca1](https://github.com/astraldev/lantice/commit/3ba0ca1))
- **dictionary:** Credit the dictionary service ([20efe64](https://github.com/astraldev/lantice/commit/20efe64))
- Reword unclear text in the app ([8101b6d](https://github.com/astraldev/lantice/commit/8101b6d))
- **practice:** Show the caret only while the field takes keys ([279ed64](https://github.com/astraldev/lantice/commit/279ed64))
- **layout:** Give the home page, footer and menu more room on phones ([bfe25bf](https://github.com/astraldev/lantice/commit/bfe25bf))
- **profile:** Read the profile without waiting for an idle browser ([bd00bf2](https://github.com/astraldev/lantice/commit/bd00bf2))
- **share:** Fit long titles and give the picture full width on phones ([5d9872a](https://github.com/astraldev/lantice/commit/5d9872a))
- **practice:** Keep the level and position on one line ([ef30e96](https://github.com/astraldev/lantice/commit/ef30e96))

### Refactors

- **corpus:** Split words with a tokenizer class ([b7147bb](https://github.com/astraldev/lantice/commit/b7147bb))
- **dictionary:** Follow every base form and split the lookup ([5a5ef93](https://github.com/astraldev/lantice/commit/5a5ef93))
- **sync:** Test the relay's rules and allow a relay on another host ([1a99b37](https://github.com/astraldev/lantice/commit/1a99b37))

### Documentation

- Add agent instructions and skills ([2521ba4](https://github.com/astraldev/lantice/commit/2521ba4))
- Rewrite the README and note the static build's traps ([1e7d588](https://github.com/astraldev/lantice/commit/1e7d588))
- License the code under Apache 2.0 ([75abbc0](https://github.com/astraldev/lantice/commit/75abbc0))
- Correct the legal pages and explain them to the reader ([71e0933](https://github.com/astraldev/lantice/commit/71e0933))
- Correct the README and the project's own rules ([3fd5bb6](https://github.com/astraldev/lantice/commit/3fd5bb6))
- Simplify code comments ([b1bc0bd](https://github.com/astraldev/lantice/commit/b1bc0bd))
- Describe the loading screen and share themes ([c72aa7c](https://github.com/astraldev/lantice/commit/c72aa7c))
- **design:** Write down the settled rules and switch off other colors ([3ddbb18](https://github.com/astraldev/lantice/commit/3ddbb18))
- **readme:** Keep only what a reader needs ([8fe1058](https://github.com/astraldev/lantice/commit/8fe1058))

### Tests

- Add behavior tests that find elements by tags ([a89949a](https://github.com/astraldev/lantice/commit/a89949a))
- Say when there is no build to measure ([bf5aa83](https://github.com/astraldev/lantice/commit/bf5aa83))
- Give a Worker's first request its own CPU limit ([2c2f1aa](https://github.com/astraldev/lantice/commit/2c2f1aa))
- Make behavior tests steady on slow machines ([4c64aee](https://github.com/astraldev/lantice/commit/4c64aee))

### Styles

- **stories:** Set the English line in italics under the title ([c120bb9](https://github.com/astraldev/lantice/commit/c120bb9))

### CI

- Check commits, CPU time and Lighthouse scores before publishing ([dedc455](https://github.com/astraldev/lantice/commit/dedc455))
