# Practice Language

A Nuxt 4 app where people translate short stories word by word. It is for practice, not
teaching: say "practice" in copy, not "learn".

`spec.md` is partly out of date. The code wins.

## Rules the code does not show

- **The server knows nothing about a user.** Progress stays in the browser and moves between
  devices encrypted, peer to peer. Requests carry only public things, such as a word.
- **Everything a person sees is the same with or without a profile.**
- **An outside package sits behind the app's own interface**, imported in one file. Server code
  never names a client package.
- **One saved course** (language, level, direction) drives every screen. No component keeps its
  own copy.
- **No hydration flash.** Browser-only data starts from a default: numbers roll from zero,
  sections show a skeleton.
- **Tests find elements by `data-action`, `data-view` and `data-value`**, never by wording or
  looks. Tag new controls.
- `public/corpus` is generated. Never edit it by hand.

## Traps

- Use Node 26 (`nvm use 26`). The formatter cannot start on older versions.
- Never stop the server on port 3000. It is the owner's.
- Never build in this folder while that server runs, or run two builds at once. They share
  `.nuxt`. Build a copy.
- `BASE_URL` points behavior tests at another server. Only Chrome is installed, so pass
  `--project=chromium`. Ask before downloading other browsers.

## Working here

- Load the `code-writing` skill before code and the `writing` skill before prose. They come from
  GitHub (`skills-lock.json`), so never edit them here.
- Propose first for a redesign. For a clear fix, just do it.
- One complaint usually means a pattern. Fix every instance at its shared source.
- Look for a maintained package before writing something by hand.
- Before handing back, run typecheck, lint and tests, and behavior tests for anything visible.
  Say what you did not run.
- Commit only when asked, straight to `main`.
