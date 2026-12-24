# Checklist

Report each item as **pass** (with the command output or file and line), **fixed**, **not applicable** or **not checked** (with the reason). "Done" is not a result.

## Script

Run it from the project, with this skill's folder in place of `<skill>`:

```bash
node <skill>/scripts/check.mjs           # against origin's default branch, else HEAD
node <skill>/scripts/check.mjs <base>    # against the branch or commit the work started from
```

It lists added lines that may break a rule, untracked files included, then the `package.json` diff. Hits are candidates, not verdicts: judge every one. Run all of it, not a few greps of your own. If Node is missing, report it as not checked.

## By reading the whole diff

- [ ] Only files and edits the request needs. Nothing the user deleted came back. No placeholder data.
- [ ] Dead code is gone. A simplification removed more than it added.
- [ ] Each new file, helper, constant, option and dependency earns its place and sits in the right module.
- [ ] Names are specific, with units and singular components. Three or more parameters use an options object.
- [ ] Siblings with the same pattern were fixed.
- [ ] Missing input throws, numeric inputs have a maximum, and batches validate before writing.
- [ ] New public options have JSDoc and `@default`.
- [ ] No JavaScript does what HTML or CSS can. Icon-only controls have labels, and ARIA follows real state.
- [ ] UI was seen in a browser: phone width, both themes, WCAG AA contrast.
- [ ] Tests cover this code, not a library. A regression test failed before the fix.
- [ ] Full typecheck and affected tests ran after the last edit. No process left running.
- [ ] Reviewer claims and browser-support claims were checked against primary sources.

## Stack checks

[Vue](./stacks/vue.md#vue-checks), [Nuxt](./stacks/nuxt.md#nuxt-checks), [React Native](./stacks/react-native.md#react-native-checks), [server](./stacks/server.md#server-checks).
