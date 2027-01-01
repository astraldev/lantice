---
name: architecture
description: Which part of the app owns which data, what each part must not know, and where a screen leads. Use before adding or moving data, a store, a request, a page, a link between pages or a setting, when a change touches the course, the language, downloads or onboarding, and when the same fault shows on several screens.
---

# Architecture

Every page is built once as a static file. Everything personal stays in the browser. The server only
looks up words, passes messages between a person's devices and receives problem reports.

For a page, a link, Back, the level or the language, also read [`flows.md`](references/flows.md).

## Who owns the data

One part owns each kind of data. Others ask it and keep no copy.

What the data is decides where it is saved:

- **Personal data**, such as progress, words and details, goes in IndexedDB through `practiceDb`. Export,
  reset, delete and sync work on what is there.
- **A choice for this device** goes in local storage. Give its shape a version, so a later release
  can read what an older one saved.
- **State that is not saved** goes in a composable, not a store.

Some of the code is older than this rule. `todo.md` lists what still has to move. Until then, personal
data in local storage has to be cleared by hand in `discardUnsaved` in `profile.ts`.

| Data                                      | Owner                    | Saved in          |
| ----------------------------------------- | ------------------------ | ----------------- |
| Course: chosen language, level, direction | `settings` store         | Local storage     |
| Effects, sound and color                  | `settings` store         | Local storage     |
| Preferences and personal details          | `account` store          | IndexedDB, synced |
| Finished stories and saved places         | `practice-history` store | IndexedDB, synced |
| Known words and words to practice         | `words` store            | IndexedDB, synced |
| Missed English words not yet looked up    | `waiting-words` store    | Local storage     |
| Progress not yet in the database          | `unsaved-progress` store | Local storage     |
| Secrets of paired devices                 | `paired-devices` store   | Local storage     |
| Place in the story on the home page       | `demo` store             | Local storage     |
| Languages a link may open without asking  | `useLanguageNotice`      | Session storage   |
| Language and level of the open story      | Its address              | The address       |
| Text being typed                          | `typing` store           | Memory            |
| Word meanings                             | `meanings` store         | Memory            |
| Stories, story counts and word lists      | Nuxt's `useAsyncData`    | `public/corpus`   |
| Which stories are on the device           | Service worker           | Browser cache     |

## What a part must not know

- **`server` and `app`** never import each other. Both import `shared`, which imports neither.
- **Corpus** has no store. Screens read it with `useCorpusCatalog`, `useCorpusLevel` and `useStory`, which
  do not know the course. The caller names the language and level.
- **Dictionary** does not import practice code. Practice asks it what a word means.
- **Where data came from** is known only to the service worker, the one part that opens the browser cache.
  Everything else makes an ordinary request, and the service worker answers from the device when it can.
- **What is on the device** is asked and changed with requests to `/offline/<kind>`, such as
  `PUT /offline/stories/fr/A1`. `offline-routes.ts` in `app/service-worker` holds every route, and each kind
  of data has a file beside it that reads and changes the cache.
- **A step**, such as `LevelStep`, does not know which page shows it or what comes next.
- **`ui` components** know no app data, only the motion setting and which dialog is open.

## Rules

- Missing data is loading, failed or unknown. It never shows as 0 or as an empty list.
- Offline, a screen shows saved data or says that it needs a connection. A new address for corpus data
  needs a rule in the service worker.
- A page opened by its address has the data the build put in it. A page reached by a link requests that
  data. Test both.
- What depends on a saved choice stays hidden, or shows a skeleton, until the choice is read.

## Before a change

1. Find the owner of the data. New data gets one owner and a row in the table.
2. Search for every screen that shows it, and decide for each one whether the change is right there. Then
   check what may still read the old shape: the service worker, data saved in the browser, stories saved
   offline, the server for a page left open, and a paired device on an older version.
3. Check it without a connection, on a first visit, and opened by a link.

If these files do not answer a question, ask the owner of the app, then add the answer.
