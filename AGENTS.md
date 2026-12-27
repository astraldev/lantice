# Lantice

A Nuxt 4 app where people translate short stories word by word. It is for practice, not
teaching: say "practice" in copy, not "learn".

## What Lantice is

A speaker of the source language practices a target language. Here the source language is English.

- Typing either side practices the target language: typing it is for writing, and typing the source
  language is for reading.
- The source language is the person's own, so none of its words is saved to practice.
- Code names the role, such as `sourceLanguage` or `targetWord`, and not `english`, so a fork can
  change the source language.

## Rules the code does not show

- **Load the `architecture` skill before adding or moving data, a page or a link.** It says who owns
  what, which parts may use each other, and where each screen leads.
- **The server knows nothing about a user.** Progress stays in the browser and moves between
  devices encrypted, peer to peer. Requests carry only public things, such as a word.
- **Everything a person sees is the same with or without a profile.**
- **An outside package sits behind the app's own interface**, imported in one file. Server code
  never names a client package.
- **One saved course** (language, level, direction) drives every screen, except an open story, whose
  address names its own. No component keeps its own copy.
- **Practice is a small core with extensions.** `app/practice/core` holds the rules of typing in plain
  code, without Vue or stores. The typing store runs it and tells the extensions in
  `app/practice/extensions` what happened. `session.ts` lists them, and they do not import each other. A store
  holds state and never acts as an extension: the extension connects a store to typing.
  An extension gets a file when it has rules of its own. One that only passes calls on is written in the list.
- **No hydration flash.** `SiteLoadingScreen` covers the first page until `useLoadingScreen` hides it.
  Later pages start from a default: numbers roll from zero, sections show a skeleton.
- **A test is either integration or behavior.** A behavior test drives the app in a browser. An integration
  test runs real modules together through their entry point, and only for what a browser cannot pin down.
  Neither mocks our own code, and nothing is exported or split off so that a test can reach it.
- **Tests find elements by `data-action`, `data-view` and `data-value`**, never by wording or
  looks. Tag new controls.
- `public/corpus` is generated. Never edit it by hand.

## Traps

- Use Node 26 (`nvm use 26`). The formatter cannot start on older versions.
- Never stop the server on port 3000. It is the owner's.
- Never build in this folder while that server runs, or run two builds at once. They share
  `.nuxt`. Build a copy.
- `BASE_URL` points behavior tests at another server. They run only in Chrome, by choice.
- The content policy blocks scripts, styles and requests to other hosts. Test new packages in a
  build, not only in dev.
- Nothing renders per request. Every page is built once as a static file, without a query. Read the
  query with `usePageQuery`, never `route.query`. A page with a parameter in its path must be named
  with `prerenderRoutes`, as `practice/index.vue` does.
- Only the dictionary and the sync relay run on the server, with 10 ms of CPU for each request.
  `pnpm measure:cpu` checks that. `pnpm measure:lighthouse` checks every page for a score of at least 85.
- Icons are bundled by scanning `.vue` files and `share-themes.ts` for their full name. An icon named elsewhere, or
  built from parts, is fetched from the server.
- The service worker exists only in a build. Behavior tests block it, and only `offline.test.ts`
  turns it on, so run those against a build.
- After a dependency change, look for `run_worker_first` in `.output/server/wrangler.json`. It
  sends static files through the server.

## Working here

- Load the `code-writing` skill before code and the `writing` skill before prose. They come from
  GitHub (`skills-lock.json`), so never edit them here.
- Load the `design-and-theming` skill before changing anything a person sees. When the owner
  settles a new visual rule, add it there in the same change.
- Propose first for a redesign. For a clear fix, just do it.
- Before a feature, ask whether a core already supports it: `app/practice/core`, `LocalDb` with
  `useAccountRecords`, or the `ui/` components. If none does, look for the smallest addition to that core
  that halves the code outside it. Then ask whether that addition names the feature it is for: the core
  gets what any feature could use, and the rule of the feature stays with it. Show the answers in the plan.
- One complaint usually means a pattern. Fix every instance at its shared source.
- Look for a maintained package before writing something by hand.
- Before handing back, run typecheck, lint, `pnpm test --changed`, and the behavior test files for
  the screens you changed. Say what you did not run.
- GitHub skips changes to docs, and runs the folders of `tests/behavior` that `scripts/affected-tests.ts`
  lists for the changed paths. Put a new test in the folder of its area, and add a new screen to the list.
- Look at every visible change with Playwright's own command line, not with a script of your own. It keeps
  one Chrome open between commands. `pnpm exec playwright cli --help` lists them all.

  ```bash
  look() { pnpm exec playwright cli "$@"; }
  look open http://localhost:3000/practice/fr/a0 --browser chrome --mobile # without --mobile for desktop
  look set-color-scheme dark
  look click '[data-action=skip-word]'
  look screenshot --filename .cache/still.png
  look close
  ```

  For an animation, record it between `open` and `close`, then lay its frames out in one picture. Recording
  needs `pnpm exec playwright install ffmpeg` once, and the grid needs the full `ffmpeg`.

  ```bash
  sleep 2 # the loading screen
  look video-start .cache/film.webm --fps 60 --size 360x732
  look type 'Je chante'
  sleep 1 # the animation
  look video-stop
  ffmpeg -y -i .cache/film.webm -vf 'fps=15,scale=240:-1,tile=6x4' -frames:v 1 .cache/film.png
  ```

- Commit only when asked, straight to `main`.
- A push to `main` deploys only when `version` in `package.json` is not the one that is live. So the
  last commit before a push that changes the app raises it, as `chore(release): 1.0.1`. Raise the
  last number unless the owner names another. Changes to docs, tests or CI need no release.
- The release commit also updates `CHANGELOG.md`. Print the entry with `pnpm changelog --from <the last
  release commit>`, put it at the top with the version and date as its heading, and list the parts of
  a large commit under its line.
- `chore(release): 1.1.1 hotfix` skips the behavior tests and Lighthouse. Use it only when the owner
  asks, and run the behavior tests for the change here first.
