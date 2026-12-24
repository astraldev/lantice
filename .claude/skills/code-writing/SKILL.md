---
name: code-writing
description: How to write and review code the way this developer does. Load before writing, refactoring, fixing or reviewing code in any language, and before styling with CSS or HTML, building UI components, writing tests, adding dependencies, or changing build tooling. Has extra rules for Vue, Nuxt, React Native and Expo, and HTTP servers. Covers verifying before writing, small diffs, deleting dead code, naming, strict types, comments, platform-first CSS, library wrappers, which tests to write, how to handle review findings, and a grep checklist to run on the diff before hand-back.
---

# Code writing

Write the smallest correct change, on facts you checked, using what the
platform and the project already have. Then review it as hard as you would
review someone else's.

## Rules for every change

1. **Check before you write.** Read the file in full, the types, two or three call sites, and the installed library's source. Never code on a guessed shape or API.
2. **Change only what the request needs.** No tidying of untouched code, no extra UI, no new abstractions, and never put back what the user deleted.
3. **Find the cause before fixing.** Reproduce the bug, name the cause, fix it there. No workaround in a consumer. A variation only one consumer needs stays at that consumer, and shared code stays feature-agnostic.
4. **Reuse before building.** The platform first (HTML, CSS, the runtime), then installed libraries, then the project's own utilities.
5. **Delete what your change makes dead.** In the same change. A simplification removes more lines than it adds.
6. **No new shared module for a few call sites.** Small repeated data stays inline. A helper with one caller lives in that caller, unless you know it will be reused or it is plainly a general-purpose utility. Then build it as a typed utility from the start.
7. **No `any`, no `as` casts, no suppression comments.** `as const` is not a cast, and is added only when the checker needs it. Fix the type or the code the linter reports.
8. **No comment unless the code cannot say it.** One plain line when one is needed. Public APIs get JSDoc with `@default`.
9. **Keep views declarative.** Conditional logic, computed objects and multi-line handlers go above the template or `return`. A stack file may allow simple values inline (React Native allows a one-call arrow and a two-way string ternary).
10. **Fix every instance.** When one file has the bug or the pattern, check its siblings and fix them in the same pass. When you add a helper or move to a new convention, convert every existing use in the same change. An explicit "only this one" from the user narrows the task. Name the skipped siblings in the hand-back.
11. **Test your own code with real implementations, and only where a test earns its place.** No test added by reflex to every fix.
12. **Review your diff before showing it.** Run [`checklist.md`](./references/checklist.md) and fix what it finds.

## How to read the rest

- Each rule is a bold imperative followed by its reason. The bold sentence is the rule.
- A rule that starts with a scope ("In Tailwind projects", "In a library", "In desktop ports") applies only there.
- A project's own `AGENTS.md`, `CLAUDE.md`, `.agents/` folder and lint config outrank this skill. A repo with no rules of its own (a docs site, a sibling service) follows the main project's rules. Follow the project and name the conflict in your hand-back.
- Permission (when to ask, when commands may run, commits, pushing, delegating) is not in this skill. It lives in the companion `dotfiles` repo, in `.agents/rules/`: `working-agreement.md`, `git-and-commits.md`, `delegation.md` and `testing.md`. If those files are not installed, follow the project's own rules, and ask before running commands the project does not already allow.
- Prose (docs, READMEs, replies, commit messages) follows the companion `writing` skill.
- Examples in backticks show the shape of a rule. Names like `useLibTimeline` or `definePreset` are illustrations, not APIs to look for.

## Pick the reference for the task

Read the file for the task before you write or review.

| Task | Read |
| --- | --- |
| Any change | [`principles.md`](./references/principles.md): verifying, small diffs, reuse, deletion, root cause, measuring |
| Naming, file layout, exports, function shape | [`naming-and-structure.md`](./references/naming-and-structure.md) |
| TypeScript, API types, errors, input bounds | [`types-and-errors.md`](./references/types-and-errors.md) |
| Writing or removing comments, JSDoc | [`comments.md`](./references/comments.md) |
| CSS, HTML, tokens, layout, motion, accessibility | [`css-and-html.md`](./references/css-and-html.md) |
| UI components, props, slots, library wrappers, demos | [`components.md`](./references/components.md) |
| Writing, fixing or auditing tests | [`tests.md`](./references/tests.md) |
| Dependencies, bundles, build scripts, lint, CI | [`dependencies-and-tooling.md`](./references/dependencies-and-tooling.md) |
| Reviewing your own or someone else's diff | [`review.md`](./references/review.md) |
| Unsure what a rule means in practice | [`before-after.md`](./references/before-after.md): real corrections, with the user's words |
| Before handing any diff back | [`checklist.md`](./references/checklist.md) |
| Vue | [`stacks/vue.md`](./references/stacks/vue.md) |
| Nuxt | [`stacks/nuxt.md`](./references/stacks/nuxt.md) (and `vue.md`) |
| React Native or Expo | [`stacks/react-native.md`](./references/stacks/react-native.md) |
| HTTP routes, middleware, database | [`stacks/server.md`](./references/stacks/server.md) |

## Writing a change

1. **Read.** The target file in full, its callers, its types, and any library source the change touches.
2. **Locate the cause.** For a bug, reproduce it on the current code and name the cause before editing.
3. **Write the smallest change.** Reuse what exists, delete what the change makes dead, keep types strict, fix the same defect in sibling files.
4. **Review and verify.** Run [`checklist.md`](./references/checklist.md) on the whole diff. Then run the checks you are allowed to run: the project's full typecheck, the affected tests, a build, and a real browser for UI.

## Reviewing a change

1. **Read the real diff.** Against the base branch, so older problems and formatting noise stay separate from the change.
2. **Judge each part.** Does each abstraction earn its weight? What does each hot path cost? Do sibling files need the same fix?
3. **Fix confirmed problems in place.** Do not hand back a list of findings. Bring the user only decisions that are theirs. Log large redesigns instead of starting them.
4. **Get a second review on substantial work.** A fresh-context reviewer catches what the author stopped seeing.

Details in [`review.md`](./references/review.md).

## Hand back

- Say what changed, what was deleted, and what was verified, with the command and its result.
- Write `not checked` for anything you did not run or see.
- Never say checks pass unless you ran them after your last edit. A typecheck of one file and a mocked test are not proof of behaviour.
- Say whether a second review ran.
- Apply the user's corrections to every instance, not only the one they pointed at, unless they limited the scope.
