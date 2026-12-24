---
name: swappable-providers
description: How to add, replace or wrap an outside package or service so the app never depends on it directly. Use when adding a dependency, swapping a sync, dictionary, storage or effects library, calling an external API, or changing app/utils/sync, server/providers or the relay.
---

# Swappable providers

The app owns an interface. A package or service is one implementation of it. Swapping it
changes one place.

## Steps

General wrapper and server rules are in
[`code-writing/references/components.md`](../code-writing/references/components.md) (Wrapping a
library) and [`stacks/server.md`](../code-writing/references/stacks/server.md).

1. Write the interface in the app's words, with no package types in it.
2. Write a contract test against the interface.
3. Add a class that implements it. A class, not a factory returning an object.
4. Keep the import of the package in one file.

## The two examples

**Device sync** (`app/utils/sync/`):

- `device-link.ts`: the `DeviceLink` interface and its failure reasons.
- `peer-link/peer-link.ts`: the `PeerLink` class. `copy-session.ts`, `share-session.ts`,
  `receive-session.ts` and `paired-connection.ts` hold the flows.
- `peer-link/private-room.ts`: the only file that imports the package.
- `app/composables/useDeviceLinkLoader.ts`: the only place that picks the implementation. It
  imports it lazily.
- `tests/integration/device-link-contract.ts`: behavior every `DeviceLink` must have.
  `device-sync.test.ts` runs it against the real relay.

```ts
export class PeerLink implements DeviceLink {
  async share(options: ShareOptions): Promise<void> {
    await new ShareSession(options, this.relayUrl).run(options.signal)
  }
}
```

**Dictionary** (`server/providers/`):

- `dictionary-provider.ts`: the `DictionaryProvider` interface.
- `free-dictionary.ts`: the `FreeDictionary` class. A valibot schema of only the fields it
  reads, `safeParse` with a "changed shape" error, private helpers.
- `cached-dictionary.ts`: the `CachedDictionary` class. It wraps any provider and remembers its pages.
- `server/utils/dictionary/dictionary.ts`: the only place that picks the implementation, from
  `useRuntimeConfig`. The service allows 1,000 requests an hour, and refused some after about 180
  in a short time, so never call it without the cache.
- `WordLookup` in `server/utils/dictionary/word-lookup.ts` takes any provider, so
  `tests/unit/dictionary.test.ts` can pass a small one.

## Rules

- Addresses, timeouts and limits come in as options, from `runtimeConfig` in `nuxt.config.ts`.
- The server stays pure. It knows no client package, its options or app data. The relay
  validates a message and passes it on. It stores nothing.
- The server never receives anything that identifies a person or their progress.
- Storage follows the same split: `LocalDb` is generic, and the stores own the schema and the
  queries.
- A wrapper with one user stays there: `canvas-confetti` is only in `useConfetti.ts`, the shader
  package only in `UiDither`.
