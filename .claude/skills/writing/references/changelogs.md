# Changelogs and release notes

Rules for changelog entries, release notes and announcements. Sentence rules are
in [`sentences.md`](./sentences.md).

Update a changelog file only when the user asks. Finish the code, then say the
changelog is pending.

## Verify every entry against the base branch

Never infer an entry from the diff surface.

- A `+` line in a diff does not mean a new symbol, because a modified line also
  shows as `+`. Confirm with `git show <base>:<file> | grep "<symbol>"` before
  writing an **Added** entry.
- Turning on a feature flag whose code already exists is **Changed** ("Enabled
  X"), not **Added**.
- A **Fixed** or **Removed** entry is valid only when the thing existed on the
  base branch before this batch.

## Entry shape

- One entry is one fact: the change type, then one short sentence saying what
  changed. Details live on the linked page.
- Name the affected API inside the sentence, or on its own line at the end when
  several are affected. Do not lead with names.
- One feature is one entry. Do not split it across storage, page and detail
  layers. Name the right kind of thing: an action is not an endpoint is not a
  composable.
- Breaking changes first, then fixes.
- No duplicate of a docs entry, no prose list of component names, no "Before,
  ..." narration.
- Say where the history starts. A forked package names what it was forked from
  and where the earlier releases are recorded.

## Technical changelog

Developers are the reader. Use backticked symbols and implementation detail.
Sections: `Added`, `Changed`, `Fixed`, `Removed`, `Deprecated`.

- A fix opens with "Resolved" and quotes the error when the user saw one, since
  users search for the message.
- Name a regression as a regression. "Now works with the v3 compiler" is wrong
  when the last release broke it. Write "Resolved the v3 build error introduced
  in 0.3.0."
- The cause takes one clause at most: "due to the leave animation running after
  unmount".

## User-facing release note

- No library names, SDK upgrades or architecture terms.
- Never imply something was broken. Write "improved", not "fixed" or "restored".
- Never present an existing feature as new.
- One line per item.

## Announcements and social posts

- One short post in plain lines. Say what shipped and what it helps with.
- State what the release makes possible, not a description of the screenshot.
- No stacked adjectives, no promise the release does not keep, no call to
  action.
- The user reviews every release note and announcement before it is published.

Example opening: "Version 2.4.0 is out. Transitions now run on the Web
Animations API."
