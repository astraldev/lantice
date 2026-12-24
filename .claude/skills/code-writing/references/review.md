# Review

## What counts

A finding is a real problem in correctness, runtime cost, types, duplication, scope, or a broken rule. Not findings:

- config nitpicks, wide auto-formatting, and anything lint, types or tests already catch
- fixes that cost more than they give
- features in use, intended behaviour, and code the user changed on purpose
- "another library does it differently": argue from this repo's constraints
- problems older than the branch

Keep a project's workaround in that project. Do not make it a universal rule.

## Handling findings

A finding is a claim until checked, and a report is not a fix.

- **confirmed findings:** Fix confirmed findings in place and re-verify. A list to approve costs the user a turn per obvious fix. Bring the user only decisions that are theirs, one at a time.
- **"why does X do this?":** "Why does X do this?" about a rule break means fix it.
- **checking a finding:** A finding is a claim, from you or a subagent. Check it against source, types and callers, or run the code. One that says callers break names those callers.
- **disputed findings:** Settle a dispute with the line, the library source or a run. If the finding was right, fix it and name the commit.
- **suggestions, severity:** Label suggestions as suggestions. Only a defect is a bug.
- **redesigns, debt:** Log redesigns where the project keeps issues (often `todo.md`) with file, line and observable outcome. Build after approval.
- **migrations:** Clear recurring debt early in a migration, before later phases multiply it.

## Your own diff

The user's review is for decisions, not for mistakes you could have found. Before they first see it:

- **checklist:** Run [`checklist.md`](./checklist.md), and check the project's `AGENTS.md`.
- **why is this here:** Ask why every modifier, parameter, helper, name and comment is there. "Nearby code does it" is no answer.
- **earlier corrections:** Re-apply every correction the user made this session.
- **subagent output:** Check subagent output for files nobody asked for.
- **hook cost:** Ask how often each hook fires and what layout it reads and writes.
- **double firing, overlap, stale results:** Ask whether each async handler or event can fire twice or overlap, and whether a stale result can overwrite a newer one.
- **walkthrough:** Walk the feature line by line from the first interaction to the last, including CSS that sets order.
- **oversized diff:** Shrink a diff far larger than its cause.
- **before a release:** Before a release, audit exports, defaults and templates.

## Second review

Whoever wrote the code reads what they meant, not what is there. Get a fresh-context review for large features, ports, subtle bugs, concurrency, caching, native code, big merges, or anything that feels overbuilt. Give it the intent, the hard constraints, and a request for evidence per item. When agents read in bulk, use two models, because one reader skews the result.

## Someone else's diff

Read it against the base branch, with `git show` or `git log -p` before blaming a line, since reordered code looks new. Separate formatting from logic, and weigh lines added against removed. After a port, say what behaviour changed. Then check:

1. Scope: only what was asked, dead code gone, no silent API break.
2. Reuse: platform and existing primitives before new helpers.
3. Types and errors: no casts or silent fallbacks, guarded reads, bounded inputs.
4. Cost: no mixed reads and writes, per-frame reactivity or idle loops.
5. Siblings updated, and claimed checks really ran.
