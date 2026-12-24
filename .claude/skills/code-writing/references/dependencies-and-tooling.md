# Dependencies and tooling

Rules for package managers, dependency choices, bundle size, build scripts,
linting, CI and releases. The project's own tooling wins wherever it differs.
These are the defaults for a project that has not decided.

## Package managers and versions

- **Use the project's package manager.** Default to `pnpm` or `bun`, never `npm`. Use framework CLIs where they exist (`nuxi module add`). Never switch package manager to get past an install error.
- **Share versions through one catalog** (pnpm or bun `catalog:` refs in the root `package.json`), not per-package pins. Deduplicate after a catalog bump.
- **Remove dependencies and `optimizeDeps` entries nothing uses.** A package an unmigrated caller still imports is in use, so remove it in the change that migrates the last caller.
- **Declare every package the code imports directly in `package.json`.** A transitive dependency is not yours, and an update can remove it.
- **Pin the runtime and CI image version** to the LTS number, not `latest`.
- **Keep an example consumer out of the workspace, and include a CI step that installs it.** Then a git or tag install is tested as a user gets it.
- **Never install a transitive peer by hand to silence a warning.** Find the compatible version instead.
- **In a published library, put runtime needs in `dependencies`.** Host frameworks and heavy tooling (`typescript`, `vue-tsc`, `eslint`) go in optional `peerDependencies`.
- **Support broad host ranges** (for example Vite 5+, Tailwind v3 and v4) unless a feature needs a higher floor.
- **Check that the package resolves under strict `pnpm`** `node_modules` after packing: `optimizeDeps.include`, subpath imports and `catalog:` refs.
- **Do not bump past what the target runtime supports.** The SDK matches the runtime (for example Expo Go). Hold major toolchain bumps until downstream tools support them.

## Adding a dependency

- **Do not add a dependency for a few lines of code.** Two date helpers stay local. In a published library, a deep-merge import is replaced by `??` on flat keys.
- **In app code that already has a merge utility installed, use it** and drop the wrapper function, because the bundle cost is already paid.
- **Do use a maintained library for a solved, complex problem.** Markdown, date maths with time zones, graph handling, schema validation of a JSON body, glob matching. A 200-line regex parser is worse. Check the registry before a custom build grows past one screen. If the library or a runtime built-in is already installed, use it, not a hand-written matcher.
- **Avoid heavy or poorly tree-shaken libraries** (`rxjs`, `ramda`, recursive deep-equal helpers) when a caller-supplied id or a small hash works.
- **When you use three functions from a utility library, let the bundler inline them.** Do not ship the whole library as a runtime dependency, and do not hand-copy it.
- **Do not add polyfills for unstandardised proposals or extra reactivity engines** when a property-plus-event contract works.
- **Do not tell users to install a dependency your module already bundles.**

## Bundle size

- **Keep the initial client chunk lean.** Do not ship formatters like `prettier` or unused parsers to the client. Load third-party widgets and tags on idle with a 5 to 10 second timeout, and load heavy packages only where the feature opens. Watch the bundler's chunk-size warning.
- **Render heavy content on the server** (Astro or Nuxt server islands, React server components), so its code never ships to the client.
- **Keep large static datasets out of source modules.** Use a database file or external storage.
- **Build packages for tree-shaking.** Set `sideEffects`, target modern ES, use type-only imports, split CSS, and load icons one at a time instead of whole icon sets.

## Patches and build scripts

- **Use official hooks before patching a dependency.** Compiler or plugin hooks beat string-patching output, so prefer an upstream fix or module over patching build output or compiled code, and drop a build setting that fights the framework. Never write compiled framework output by hand in a test or a fixture.
- **Do not maintain path or regex lists by hand in build config.** Express groupings as rules, so a new group is one entry, and keep the file compact.
- **Keep any unavoidable patch or vendored code minimal.** Do not unpack whole packages into `vendor/`.
- **Do not pull in a heavy foreign toolchain** when a short script or a native API works.
- **Use a standard bundler** (`tsdown`, Vite) instead of a custom build, watch and `d.ts` script.
- **Compute derived build data from source** instead of hardcoding it. Do not generate on-disk files that duplicate an artifact the build already compiles.
- **Write repo scripts in TypeScript or JavaScript** that the project's runtime runs directly. Not Python, not clever shell. Prefer one small CLI (for example with `citty`) over many loose scripts.
- **Use a standard tool when one exists** (`ffmpeg`) instead of custom native code.

## Linting

- **Use built-in ESLint, Stylelint and `tsconfig` rules before writing a custom check.** Drop a custom rule when its friction for developers outweighs what it protects.
- **Exclude generated and agent-tooling folders from lint and typecheck.** Notes and build output are not source.
- **Keep a library's lint rules with that library,** not in a house style config.
- **Never use inline lint or type suppressions.** No `eslint-disable`, `@ts-ignore`, `@ts-expect-error` or `@ts-nocheck`. Fix the code the rule reports.
- **Make autofixes keep formatting,** including multi-line splits.

## Scripts and CI

- **Give every package the same script names.** `test`, `test:unit`, `test:integration`, `typecheck`, `lint`, `lint:fix`, `clean`, `build`.
- **`lint` never typechecks.** `typecheck` is its own script, and the root has one too.
- **`lint:fix` runs every linter the package uses** (ESLint and Stylelint).
- **Run independent checks in parallel.**
- **Make every build and check step work in CI with no manual command or force flag,** and do not add an env flag that nothing sets.
- **Do not run a script that needs dev dependencies in a pre-install hook.** `node_modules` does not exist yet, so use a post-install hook.
- **In CI, lint only the changed files and avoid duplicate runs of the same job.**
- **CI calls the root scripts.** It does not re-implement them.
- **Share install and build caches across CI jobs.** Do not reinstall and rebuild from scratch in each parallel job.
- **Turn off third-party telemetry when project policy says so.**
- **Release through the project's release script** (`changelogen`, `pnpm release`). Do not hand-edit `CHANGELOG.md` or the version field. Whether to run a release at all follows `dotfiles`.
