# Comments

Rules for comments inside code and for JSDoc on public APIs. Prose in docs and
READMEs follows the `writing` skill.

## Internal comments

### The default is none

Write a comment only when all three of these hold:

1. The code cannot say it. A better name, a type, a guard or the next line would not carry the same fact.
2. A reader with no context understands it in plain words. No jargon chains like "composing component's rule for a slotted svg".
3. The file already uses comments. A types file or a comment-free module stays comment-free.

If any one fails, delete the comment. When unsure, delete it.

### What a surviving comment looks like

- **One line, after a blank line.** Use two lines only when the reason does not fit in one. In C and Objective-C, use the block form the codebase requires, without `Returns:` boilerplate.
- **State the mechanism or the reason, not the steps and not the outcome story.** `// Return early so the native file manager does not open` names what happens. `// Archive Utility shows extracted files in Finder` narrates. Name the function or behaviour outright and use the plain verb (`flatten`, not a metaphor), so the reader needs no background.
- **Non-obvious domain facts are worth a line, and so is a gap in a library.** Name the missing hook, or the reason a line forces a re-parse. Put the comment at the logic it explains, not far above it. A comment that names a cause also says what the code does about it, so "the backend rejects an empty string" is half a comment without the fallback. A comment that needs rereading to parse is rewritten as one plain line. `// subscriptionId present means edit, not a new follow.`
- **Verify what a comment claims before you write it.** For a claim about a dependency, open its source and name the file. A wrong comment is worse than none.
- **Describe only the line or block directly below.** A comment above a condition says what that condition tests. It does not describe the caller, name another function, or mention one caller's option inside a generic helper.
- **Use exact counts and lists.** Not "various" or "other". Not positional words like "above".
- **Word sibling comments in parallel.**
- **A requested comment is one plain line in the requester's terms.** Do not list every branch.
- **If the code needs a long comment, rename the code first.** If a comment's framing is wrong, rewrite it from scratch instead of patching words.

### Never write

- Section banners: `// ---- Handlers ----`, `// 1. Refs`, `<!-- Loading state -->`. Two exceptions: a long file marks its groups with region markers, and a block whose syntax is not self-explanatory (for example a translation block) gets a marker naming what it is.
- Restatements of a rule or of the code: `// Storage keys as constants`.
- Design debates and multi-line rationale. Put decisions in an ADR, the project's decisions file or the PR, and add no comment to an approved file for a simple fix.

### Comments from reviewers and other agents

- **Trim the comments you added, and leave the ones the user wrote.** When the user says to keep one, it stays.
- **Treat a suggested comment as a draft.** Run it through the three tests above. Never paste it in as written.
- **When the user flags one comment, audit every comment you added.** Run `git diff <base> -U0` and check every added comment line in every touched file, not only the one quoted.

### Config files and patch headers

- **Keep comments in config files (`.csproj`, Vite, CI) to the minimum.**
- **A dependency patch gets a two-line header.** Why the patch exists, and what feature is lost. Explain any unfamiliar symbol inline.

## Public API JSDoc

- **Document every exported option, prop, type field and composable.** Editor hover shows it. Do not document one field and leave its siblings blank.
- **Add `@default` to every property that has a default.** `/** Animation duration in ms. @default 400 */`
- **Describe behaviour the caller can observe, not how it is done.** Say "calls run once the element mounts", not "buffered in a proxy queue". Cover creation and disposal first, then how updates behave. Use a real list for a list, remove anything not relevant to a caller of the public API, and word sibling options in one style. Internals get no banner doc.
- **Reference the paper or article at the top of a non-obvious algorithm.** One line with the link.
- **A deliberate reimplementation gets one line naming what it matches.** `/** Same reactivity model as VueUse toReactive, kept inline to avoid a dependency. */`
- **Do not copy public JSDoc onto private helpers.** Keep internal helpers unexported and lean.
