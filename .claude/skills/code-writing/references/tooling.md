# Dependencies and tooling

Defaults for a project that has not decided. The project's own tooling wins.

## Packages and versions

An install should give every machine the same tree, so versions are declared, shared and never forced.

- **package manager, npm:** Use the project's package manager, else `pnpm` or `bun`, never `npm`.
- **install errors:** Never switch to get past an install error.
- **framework CLIs:** Use framework CLIs (`nuxi module add`).
- **runtime, Bun, Node:** One runtime per project: Bun for everything, or Node with pnpm.
- **catalog, shared versions:** Share versions through a catalog (`catalog:`). Deduplicate after changes.
- **transitive dependencies:** Declare every package you import, since an update can drop a transitive one.
- **unused dependencies:** Remove what nothing imports, `optimizeDeps` entries included, in the change that migrates the last caller.
- **LTS, CI image:** Pin the runtime and CI image to the LTS number.
- **peer dependencies, warnings:** Never install a transitive peer by hand, which hides the version conflict. Find the compatible version.
- **version bumps:** Do not bump past the target runtime (Expo Go) or downstream tools.
- **dependency bots:** Dependency bots run quarterly or not at all, because weekly pull requests are noise.
- **published library:** In a published library: runtime needs in `dependencies`, host frameworks and heavy tools in optional `peerDependencies`, broad host ranges, and a check that the packed package resolves under strict `pnpm` (`optimizeDeps.include`, subpath imports, `catalog:` refs).
- **example consumer:** Keep an example consumer outside the workspace and install it in CI.

## Adding a dependency

A package is code you ship and cannot fix. Take it when the problem is harder than the package is heavy.

- **when to add a package:** Not for a few lines of code. Yes for a solved, complex problem: markdown, time zones, schemas, glob matching. Check the registry before custom code outgrows one screen.
- **package adapter, app:** In an app, put it behind your own interface in one adapter file, so it can be replaced, contract test first. Keep its names and types out of server code.
- **heavy libraries, tree-shaking:** Avoid heavy or poorly tree-shaken libraries (`rxjs`, `ramda`, deep-equal helpers). When you use three functions, let the bundler inline them.
- **polyfills:** No polyfills for unstandardised proposals, no extra reactivity engines.
- **bundled dependencies:** Do not tell users to install what your module bundles.

## Bundle size

Every visitor pays for the first chunk, whether or not they use what is in it.

- **initial chunk:** Keep the first client chunk lean, without formatters or unused parsers, and watch the chunk-size warning.
- **third-party tags, lazy loading:** Load third-party tags on idle with a 5 to 10 second timeout, and heavy packages where the feature opens.
- **prerender, server render:** Prerender what is the same for everyone. Render heavy content on the server.
- **large datasets:** Large datasets live in a database or external storage, not source modules.
- **tree-shaking, `sideEffects`:** Set `sideEffects`, target modern ES, use type-only imports, split CSS, load icons one at a time.

## Patches and build scripts

Custom build code breaks on the next upgrade, and only its author can fix it.

- **patching a dependency, vendoring:** Use official hooks or an upstream fix before patching. Keep any patch minimal, and never vendor whole packages or hand-write compiled output.
- **build settings:** Drop a build setting that fights the framework.
- **bundler, standard tools:** Use a standard bundler (`tsdown`, Vite) and standard tools (`ffmpeg`), not custom builds or heavy foreign toolchains.
- **generated data, path lists:** Derive build data and groupings from source. No hand-kept path lists, no duplicate generated files.
- **repo scripts, Python, shell:** Repo scripts are TypeScript or JavaScript, ideally one small CLI (`citty`). Not Python or clever shell.
- **shell in config, git:** No shell or git command inside a config file: the build fails where the tool is missing. Read an env variable CI sets.

## Linting

A rule should catch real mistakes without a human. If people work around it, it is the wrong rule.

- **ESLint setup:** New TypeScript project: `@eslint/js`, `typescript-eslint` and `@stylistic/eslint-plugin` `customize()` with `max-len` 95: single quotes, no semicolons, `else` on its own line.
- **Nuxt ESLint:** Nuxt: `@nuxt/eslint-config` with `stylistic: true`.
- **framework config:** No framework config without the framework.
- **custom lint rules:** Built-in rules before custom checks. Drop a custom rule that costs more than it protects.
- **lint exclusions:** Exclude generated and agent folders.
- **library lint rules:** A library's rules live with that library.
- **`eslint-disable`, `@ts-ignore`:** No `eslint-disable`, `@ts-ignore`, `@ts-expect-error` or `@ts-nocheck`.
- **autofix:** Autofixes keep formatting.

## Scripts and CI

What runs locally and in CI should be the same command, so a red build can be reproduced.

- **script names:** Same script names in every package: `test`, `test:unit`, `test:integration`, `typecheck`, `lint`, `lint:fix`, `clean`, `build`. `lint` never typechecks. The root has a `typecheck` too. `lint:fix` runs every linter.
- **CI scripts:** CI calls the root scripts, with no manual step, force flag or unset env flag.
- **pre-install hooks:** Pre-install hooks cannot use dev dependencies, which are not installed yet.
- **CI speed, caching:** Keep CI short, with files split by purpose. Check only what changed, in parallel, sharing caches and one build, splitting slow checks across machines.
- **superseded runs:** Cancel superseded runs.
- **commit message rules:** Enforce commit message rules in a git hook, so they fail before the push.
- **performance budget:** Block a deploy over a fixed budget for server CPU time and page speed.
- **hotfix path:** Offer a hotfix path that skips slow checks, used only when the user asks.
- **telemetry:** Turn off third-party telemetry when policy says so.

## Releases

Anyone should be able to tell what is live and what changed to get there.

- **releasing, permission:** Release or deploy only when the user asks.
- **release script, changelog:** Use the project's release script (`changelogen`). Never hand-edit the version or `CHANGELOG.md`, which is technical, generated from commits, with a compare link per release.
- **version number:** Every deploy has its own version, shown in the app. Raise the patch, unless the user names a number, in the last commit before the push. Docs, test and CI changes need none.
- **deploy trigger:** Deploy when the version differs from the live one, not from the last push: a cancelled run would lose its release.
