# Review

How to review your own diff before hand-back, and how to review someone else's.
Approval, commits and delegation briefs live in `dotfiles`
(`.agents/rules/working-agreement.md`, `git-and-commits.md`, `delegation.md`).

## What counts as a finding

A finding is a real problem in one of these:

- correctness
- runtime cost
- types
- duplication
- scope (changes nobody asked for)
- a broken rule from this skill or the project's own rules

Not findings:

- **Low-value config nitpicks.** A redundant `tsconfig` exclude or a harmless ignore entry.
- **Refinements that cost more than they give, and notes with little benefit.** Judge each note, tell the user the verdict, and when a fix is wanted keep it to the stated range, because a dev-only warning does not justify runtime cloning or extra state.
- **Findings that lint, the formatter, the typechecker or existing tests already catch.** The same goes for intended behaviour, so leave them out, or list them in one nitpick line at the end.
- **Features that are used.** A bloat audit removes dead or misplaced code, not props that callers rely on.
- **Code the user changed on purpose.**
- **"Another library does it differently."** Argue from this repo's measured constraints (bundle size, coupling, maintenance), not from what an unrelated project does.

Keep project-specific workarounds scoped to the file or project that needs them. Do not turn one instance into a universal rule.

## Handling findings

- **Fix confirmed findings in place.** Do not hand back a list of findings to approve. Fix them and re-verify. Bring the user only the decisions that are theirs, one at a time.
- **When the user asks "why does X do this?" about a rule break, fix it.** The question is the request.
- **Verify every reviewer or subagent finding before acting on it, and read the related files before flagging your own.** A finding is a claim, so check it against the source, the types, the contract and the rules. Ask reviewers for evidence: command output, the package source they opened, a grep. Judge a thread that depends on codebase understanding only after tracing the components.
- **A finding that says a change breaks callers or skips a guard names the callers and the guard it checked.** Ask the reviewer for them, and treat a finding without them as unproven.
- **Answer a disputed finding with the line, the library source or the run that settles it.** When the finding was right, fix it and name the commit.
- **Label a suggestion as a suggestion.** Only a defect is a bug, and severity follows from that.
- **Log redesigns and deeper debt instead of rewriting during review.** Write the item with the file, line and the observable outcome where the project keeps its issues (often `todo.md`). Build it only after approval.
- **Fix every instance, not the one named.** A bug in one dropdown means checking every sibling input. A flagged comment means auditing every comment the change added. When the user names one target and excludes the siblings, that instruction narrows the task and wins, and the hand-back names the siblings you skipped.
- **Clear recurring legacy debt early in a migration,** before later phases multiply it.

## Provenance

- **Read the real diff before blaming code.** `git show HEAD`, `git log -p` or the diff against the base branch. A reordered function looks new in a working-tree diff.
- **Keep old problems out of your findings.** A limitation that existed before the branch is not the branch's regression.
- **Question large growth.** A fix with more added lines than removed lines, or a diff far larger than the root cause needs, is over-reach, so shrink it before you show it.
- **After a large refactor or port, say what behaviour changed and what stayed the same.**
- **Do not flag wide auto-formatting changes** as findings.

## Reviewing your own code

Do this before the user first sees the code, not after they ask.

- **Run [`checklist.md`](./checklist.md) item by item.**
- **Check the diff against both the project's `AGENTS.md` and this skill.** The project wins a direct conflict. Flag the conflict.
- **Ask "why is this here?" of every modifier, parameter, helper, name and comment.** "It compiles" and "nearby code does it" are not answers.
- **Re-apply every correction the user made earlier in the session** to the new code.
- **Check subagent output for files nobody asked for.** Delete speculative constants files, helpers and wrappers.
- **Check the cost of every added line.** How often does this hook fire? What layout does this pass read and write? Did a review fix add a reflow or block a thread?
- **Before release work, audit exports, defaults and templates** for stale defaults and missing subpath exports.
- **Test doubtful findings by running the code** before changing working code because of them.
- **Ask of every async handler and emitted event whether it can fire twice or overlap.** Check that it is idempotent, and that a stale token or a second trigger cannot overwrite a newer result.
- **Walk a feature line by line from the first user interaction to the last.** Do not say a rule holds until you have seen what decides it, including the CSS that sets order.

## Second review

- **Get a fresh-context review on substantial work.** Large features, ports, subtle bugs, concurrency, native code, big upstream merges, or anything that feels overbuilt. A reader without your context catches what you stopped seeing.
- **Name in the hand-back whether a second review ran.**
- **Brief the reviewer** with the intent, the hard constraints and a request for evidence per item (see `dotfiles` `.agents/rules/delegation.md`).

## Reviewing someone else's diff

1. **Provenance and size.** Read the diff against the base branch. Separate formatting from logic. Note lines added against lines removed.
2. **Scope.** Only requested areas changed. Dead code was deleted. No speculative shared modules. No released API broke silently.
3. **Reuse.** Platform features and existing primitives were used before new helpers or wrappers.
4. **Types and errors.** No `any` or casts. No silent fallbacks. Single-row reads are guarded. Inputs are bounded. Shared budgets are checked in aggregate.
5. **Cost.** No reads and writes interleaved in render hooks. No reactive reads per frame. No idle loops.
6. **Siblings and verification.** Sibling callers were updated. Tests use real code without spam. Claimed checks ran against real builds and browsers.
