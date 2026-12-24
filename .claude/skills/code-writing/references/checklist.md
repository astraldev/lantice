# Checklist

Run this on the diff before handing code back. Report each item as one of:

- **pass**, with the evidence: the command and its output, or the file and line you read
- **fixed**, with what you changed
- **not applicable**, with the reason
- **not checked**, with the reason (for example, the command was not authorised)

A checklist answered with "done" was not run.

Set these first:

```bash
BASE=$(git merge-base HEAD origin/main)    # or the branch the work started from

# Every added line as file:line: text, including files git does not track yet.
ADDED() {
  git diff "$BASE" -U0 -- "$@" | awk '
    /^\+\+\+ b\//   { file = substr($0, 7) }
    /^@@/             { split($3, a, ","); line = substr(a[1], 2) }
    /^\+[^+]|^\+$/    { print file ":" line ": " substr($0, 2); line++ }'
  git ls-files --others --exclude-standard -- "$@" | while read -r f; do
    awk -v f="$f" '{ print f ":" NR ": " $0 }' "$f"
  done
}
# Added lines in code and style files only (skips Markdown and other prose).
ADDED_CODE() { ADDED '*.ts' '*.tsx' '*.js' '*.mjs' '*.mts' '*.vue' '*.astro' '*.svelte' '*.css' '*.scss'; }
```

Each grep prints `file:line: text`. Review every hit by hand: a grep finds candidates, it does not decide.

## 1. Scope and structure

Rules: [`principles.md`](./principles.md), [`naming-and-structure.md`](./naming-and-structure.md)

- [ ] `git diff --stat "$BASE"`: only files the request needs. No new files nobody asked for.
- [ ] `git diff "$BASE"` read in full: no tidying of untouched code, nothing the user deleted came back, no debug UI or placeholder data.
- [ ] `{ git diff --name-only --diff-filter=A "$BASE"; git ls-files -o --exclude-standard; } | grep -E '(^|/)index\.(ts|js|mts)$'` returns nothing (no new barrel files).
- [ ] New helpers and constants files: each has more than one caller, or a name that says more than the inlined code.
- [ ] Code your change made dead is deleted: unused exports, props, files, folders, doc references.
- [ ] A simplification or migration removed more lines than it added (`git diff --shortstat "$BASE"`).
- [ ] New names: singular component names, units in duration and size names, no vague names (`data`, `current`, `key`).
- [ ] Each new file, helper and type sits in the module for its domain and consumers, and a group of related files has a folder.
- [ ] Functions with three or more parameters take an options object.
- [ ] `ADDED_CODE | grep -E '(function\s*\w*\s*|=\s*(async\s*)?)\(\s*\{[^)]*\}[^)]*\)\s*(=>|\{)'` returns nothing, or each hit is a union-typed props case with explicit defaults (no destructured parameters).
- [ ] `ADDED_CODE | grep -E '\.(catch|then)\(\w+ => \w+\(\w+\)\)'` returns nothing (no wrapper arrows around a function that takes the same argument).
- [ ] `ADDED_CODE | grep 'String\.raw'` returns nothing (regexes are literals).
- [ ] `ADDED_CODE | grep -E 'console\.(log|debug|info|trace|dir)\(|debugger\b'`: each hit existed before your change, or is deleted now that the fix is confirmed.
- [ ] `ADDED_CODE | sed 's/?\.//g; s/??//g' | grep -E '\?[^;?]*\?|\?[^;]*:[^;]*\?'` returns nothing (no nested or chained ternaries).
- [ ] Sibling files with the same pattern or bug were checked and updated.

## 2. Types and errors

Rules: [`types-and-errors.md`](./types-and-errors.md)

- [ ] `ADDED_CODE | grep -E '[:<,|(]\s*any\b|\bas any\b|\bany\[\]'` returns nothing.
- [ ] `ADDED_CODE | grep -E '\bas [A-Za-z{(\[]' | grep -vE '\bas const\b|import .* as |\* as |export \{[^}]* as '` returns nothing, or each hit is a validated `unknown` boundary with a reason.
- [ ] `ADDED | grep -E '@ts-(ignore|expect-error|nocheck)|eslint-(disable|enable)'` returns nothing.
- [ ] The project's full typecheck passes, or is reported `not checked`.
- [ ] Missing required input throws with a clear message. No silent fallback.
- [ ] Every new numeric input or `limit` has a maximum.
- [ ] Batch writes validate everything before writing anything.

## 3. Comments

Rules: [`comments.md`](./comments.md)

- [ ] `ADDED_CODE | grep -E '(^|[^:])//|/\*|<!--'` lists the added comments (skip URL hits). Each one passes the three tests in `comments.md`, or is deleted.
- [ ] `ADDED | grep -E '(//|/\*|<!--)\s*(-{2,}|={2,}|[0-9]+\.)'` returns nothing (no banners or numbered sections).
- [ ] Every new exported prop, option and type field has JSDoc. Every defaulted one has `@default`.

## 4. CSS, HTML and components

Rules: [`css-and-html.md`](./css-and-html.md), [`components.md`](./components.md)

- [ ] New JavaScript that reproduces a native element or CSS feature is replaced by the native one.
- [ ] `ADDED_CODE | grep -E '#[0-9a-fA-F]{3,8}\b'` returns nothing outside token definitions.
- [ ] `ADDED_CODE | grep '!important'` returns nothing.
- [ ] `ADDED_CODE | grep -E 'line-height:\s*[0-9.]+(px|rem|em)'` returns nothing.
- [ ] `ADDED_CODE | grep -E 'calc\(.*[-+] 0\s*\)|calc\(\s*0\s*[-+]'` returns nothing (no unitless 0 in a length `calc()`).
- [ ] `ADDED_CODE | grep -E 'scrollWidth|getComputedStyle|getBoundingClientRect'`: each hit reads before any write and is not inside a per-frame loop.
- [ ] `ADDED_CODE | grep -E '<(div|span)[^>]*(@click|v-on:click|onClick)'` returns nothing (no clickable divs).
- [ ] Icon-only controls have a label. ARIA state is bound to real state.
- [ ] Contrast passes WCAG AA in light and dark mode, and the layout holds at phone width. Report `not checked` if no browser was used.
- [ ] Every "browser X lacks Y" claim cites MDN compat data or release notes.
- [ ] A shared component's bug was fixed in the shared component, not overridden in a consumer.

## 5. Tests and tooling

Rules: [`tests.md`](./tests.md), [`dependencies-and-tooling.md`](./dependencies-and-tooling.md)

- [ ] New tests test this code, not a library's internals, and were not added by reflex to a small fix.
- [ ] `ADDED | grep -E 'vi\.mock|jest\.mock'`: each hit mocks an edge (network, time, native module), not the app's own code.
- [ ] A new regression test was seen failing on the code before the fix.
- [ ] `git diff "$BASE" -- '**/package.json'`: no new dependency for a few lines of code, no hand-installed transitive peer, versions come from the catalog.
- [ ] Only the affected tests were run, and no background process was left running.

## 6. Hand-back

Rules: [`review.md`](./review.md)

- [ ] Every finding from your own review was fixed in place, not listed.
- [ ] Every reviewer suggestion you applied was checked against source first.
- [ ] The hand-back says whether a second review ran.

## 7. Stack checks

Run the stack's own checks when the diff touches that stack.

| Stack | Checks |
| --- | --- |
| Vue | [`stacks/vue.md`](./stacks/vue.md#vue-checks) |
| Nuxt | [`stacks/nuxt.md`](./stacks/nuxt.md#nuxt-checks) |
| React Native or Expo | [`stacks/react-native.md`](./stacks/react-native.md#react-native-checks) |
| HTTP server or database | [`stacks/server.md`](./stacks/server.md#server-checks) |
