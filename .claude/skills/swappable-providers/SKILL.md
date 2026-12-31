---
name: swappable-providers
description: How to add, replace or wrap an outside package or service so the app never depends on it directly. Use when adding a dependency, swapping a sync, dictionary, storage or effects library, calling an external API, or changing app/utils/sync, server/providers or the relay.
---

# Swappable providers

The app owns an interface, and a package or service is one implementation of it, so a swap changes
one place. General rules are in
[`code-writing/references/writer/components.md`](../code-writing/references/writer/components.md) (Wrapping a
library).

1. Write the interface in the app's words, with no package types in it.
2. Write a contract test against the interface.
3. Add a class that implements it, not a factory that returns an object.
4. Import the package in one file, and pick the implementation in one file.

|                | Device sync (`app/utils/sync/`)                  | Dictionary (`server/providers/`)              |
| -------------- | ------------------------------------------------ | --------------------------------------------- |
| Interface      | `device-link.ts`                                 | `dictionary-provider.ts`                      |
| Implementation | `peer-link/peer-link.ts`                         | `free-dictionary.ts`                          |
| Picked in      | `app/composables/sync/useDeviceLinkLoader.ts`    | `server/utils/dictionary/dictionary.ts`       |
| Tests          | `tests/integration/sync/device-link-contract.ts` | `tests/integration/server/dictionary.test.ts` |

## Rules

- Addresses, timeouts and limits come in as options, from `runtimeConfig` in `nuxt.config.ts`.
- The relay validates a message and passes it on. It stores nothing.
- The dictionary service allows 1,000 requests an hour, and refused some after about 180 in a
  short time. Never call it without `CachedDictionary`.
- `LocalDb` is generic. `PracticeDb` extends it with the schema and the queries.
- A wrapper with one user stays there, such as `canvas-confetti` in `useConfetti.ts`.
