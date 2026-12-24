# Changelog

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
