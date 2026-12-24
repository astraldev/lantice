# HTTP server and data access

Rules for route handlers, response contracts, validation, auth middleware,
queries, migrations and logging. The general rules still apply.

## Handlers

- **A handler parses, guards, delegates and returns.** Queries, outbound calls and permission checks live in domain modules.
- **Read input through the framework's accessors,** not raw request internals.
- **Read two or three sibling routes before writing a new one,** and match their response shape exactly.
- **Use one response contract for success, failure and no-op.** Never add a second wrapper shape. Diff a success payload against a failure payload: every key (`data`, `message`, `code`) is either on both or on neither.
- **Throw through the project's error helper with a machine-readable code.** Normalise an error before logging it. When the failure came from the backend, forward its response or let the request fail, because an error you cannot handle replaces the one the backend would give.
- **Health and status endpoints catch their own failures** and return status data (`{ database: "disconnected" }`).
- **Fetch through the project's existing cache layer, on the server as on the client.** Do not build a bespoke structure beside it or stack a second caching layer on it.
- **Keep a request helper to the endpoint call.** Callers own caching, params and pagination, and code that does not belong to the endpoint is removed from it.
- **Send a custom header only on the requests that need it.** Check every entry in a condition list, because a redundant entry sends the header to every internal route and can fail on CORS.
- **Decide values the server owns, such as the app version, on the server.** Do not accept them from the request body.
- **Do not await a fire-and-forget request on the render path.** A timing or telemetry call must not add latency to the response.
- **When the backend lacks a capability, ask for an endpoint.** Do not build a makeshift client workaround, and leave a logger placeholder until it exists.
- **Hand data that must persist to the backend.** A frontend server that sits in front of a separate backend keeps nothing durable.
- **Use a class only where state and an invariant belong together.** Write the rest as plain functions with no encapsulation or polymorphism patterns, and make a storage module one factory that returns its operations.

## Validation

- **Validate body and query at the boundary,** before any lookup or write.
- **Use the project's schema library.** In a new project, set one up with the first endpoint.
- **Validate PATCH bodies against a partial schema.**
- **Put shapes used by several routes in a package the client shares.**
- **Model structured data in the backend.** The client should not parse prose or map display strings to data.
- **Accept only relative paths for redirects and route strings.** Trim them, and reject any protocol or protocol-relative form.

## Routes and middleware

- **Follow the file conventions.** Method suffixes (`.get.ts`, `.post.ts`), import aliases instead of `../` chains, and numeric prefixes on ordered middleware (`0.auth.ts`).
- **Ship a resource's full CRUD set together,** with one shared `[id]` parser.
- **Put fixed segments before variable ones in proxy URLs** (`<duration>/<path>?query`), so endpoints are easy to find in network tools.
- **Protect a route prefix with middleware in the same change as the first route under it.** Never assume a route is protected from its path. Read the middleware.
- **Block dev-only routes in production** explicitly.
- **Build and parse URLs with the project's URL helper, especially on the server.** Use 301 for a permanent redirect and 302 for a temporary one.
- **Do not mix guard styles.** `require*` throws. `verify*` returns a result. Grep every `verify*` call to confirm its result is checked.

## Auth and secrets

- **Hash cached credentials,** and cap the cache TTL at the token's expiry.
- **Re-check revocable account state on every request.**
- **Validate `aud` and `iss` on third-party tokens.**
- **Build and verify shared header secrets in one shared module.**
- **Missing security config warns at boot and fails closed at use.** A destructive control, such as clearing a cache, needs its own key and does nothing without it, so do not overload a public parameter.
- **Declare a required env var as required in the config schema.** An optional marker hides a missing secret until use.

## Queries

- **Guard single-row reads.** `const [row] = ...` without a check returns `undefined` as if it were a row. Read `rows[0]`, and throw not-found when it is missing.
- **Guard `.returning()` writes the same way,** so an update that matched nothing does not return 200.
- **Count and page queries share one filter expression.** Build optional filters as `undefined` into one `where`.
- **Bound `limit` in one shared pagination parser.**
- **Only best-effort side effects get a swallowing `try/catch`.** Audit logs and analytics may fail quietly. The main write must not.
- **Invalidate by flag or cache group, not by clearing the whole cache.** Clearing everything costs every caller a cold start.

## Schema changes

- **Update everything a schema change touches in the same change.** Validators, shared client types, seeds, admin forms, search fields and caches.
- **Run every schema change and seed through the migration tool.** Never hand-edit a live database or the migrations table.
- **Split DDL that hangs inside a transaction** into its own migration.

## Logging

- **Resolve the logger once at module scope,** not per request.
- **Log once, where the error is handled,** with the ids needed to trace it.
- **Keep existing logs.**
- **Strip token and email fields at the logger, and never log them.** Redact in one place, not at each call site.
- **Log failures with a short code from one enum, and comment what each code means.** Free strings are hard to search and drift.
- **In dev, keep local server logs and skip the remote log transport.** Remote shipping from a dev machine is noise.

## Server checks

```bash
grep -n 'const \[' <file>      # each destructured row is guarded before use
grep -n 'verify' <file>        # each verify* result is checked
grep -n 'useLogger\|getLogger' <file>   # resolved at module scope, not in the handler
```
