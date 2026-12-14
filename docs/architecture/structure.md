# Structure

```
src/
  contract/index.ts   the shared Zod contract; the frontend vendors this file
  config.ts           environment variables to a validated Config
  server.ts           buildServer(): the services and routes over a given Store and BlobStore
  main.ts             the server process: opens the Stores, sweeps, listens, prints the first-run link
  cli.ts              backup, restore, migrate, reset-owner-password
  version.ts          the server's version, from package.json
  modules/<feature>/  routes.ts (HTTP only), service.ts (the rules), presenter.ts (HAL bodies)
    accounts          Local Accounts: the Owner, members, password reset
    sessions          sign-in, Sessions and the Devices behind them
    pairing           Pairing Codes and the first run
    sync              the push and the feed (decide.ts holds the rules), Live Updates
    blobs             Attachment bytes
    shares            Share Links
    housekeeping      the daily sweep: old Tombstones, expired Sessions, used or expired Pairing Codes, orphan Share Links and blobs
    backup            the Server Backup and its directory format; no routes
    meta              the HAL root and /health
  store/              the Store and BlobStore interfaces, their records, their contract suites
  infra/              what picks, guards and implements them; the only place that imports a driver
    sqlite/           the default Store
    postgres/         the PostgreSQL Store, loaded only with DATABASE_URL
    blobs/            disk and S3 Blob Stores, and the in-memory one for tests
  http/               what routes share: hooks, errors, docs, the PWA, HAL, ETags, cookies, sendBlob
  shared/             secrets and hashing, passwords, the clock, the server's errors
  test/               the API tests and their helpers, the Store contract's runner
drizzle/sqlite/, drizzle/postgres/   generated migrations, applied when the Store opens
scripts/openapi.ts    writes docs/openapi.json
```

## Rules

- A route file is HTTP only: schemas, auth, status codes, cookies and headers.
- A service is a class that takes what it needs in its constructor and knows nothing of Fastify (ADR 0007).
- `server.ts` builds every service once and hands them to the routes as `app.services`.
- Services throw the errors in `shared/errors.ts`, and `http/errors.ts` turns them into problem details.
  `sendProblem` is left to the hooks, the not-found handler and the blob routes, whose early answers [`http.md`](http.md) describes.
- No route file imports another; what two features share lives in `http/`, `shared/` or a presenter.
- Services reach records only through the async `Store` (ADR 0006), shaped by the domain, and its records carry no SQL nulls and no Drizzle types.
- Only `src/infra/` imports `drizzle-orm`, `better-sqlite3`, `pg`, `@electric-sql/pglite` or `@aws-sdk/*` (the contract suites may, to set up real backends), and nothing under `src/modules/`, `src/http/`, `src/store/` or `src/shared/` imports `src/infra/`; Biome's `noRestrictedImports` fails the build otherwise.
- `infra/open.ts` loads PostgreSQL and S3 with a dynamic `import()`, so a SQLite and disk install never loads their drivers.
- Work that must not interleave with another request runs in one `transaction(fn)` and takes `accounts.lock` before its first read; inside it only the `tx` is used and no byte or network I/O happens.
  The rules, and how each database keeps them, are in [`transactions.md`](transactions.md).
- The Server Backup reads every record in one snapshot and writes into an empty Store only, as [`transactions.md`](transactions.md#the-server-backup) describes.
- `buildServer()` takes its config, Store and BlobStore as arguments and never calls `listen()`.
- Tests run the real app over `app.inject()` against a real Store, never a mock, and a unit test sits next to what it tests.
  The two Vitest projects, the contract suites and the variables that add a real PostgreSQL and S3 are in [`testing.md`](testing.md).
- `src/contract/index.ts` imports only `zod`, because it runs in the browser too.
- Requests are validated at the boundary with the contract's schemas, and every error leaves as RFC 9457 problem details.
- `docs/openapi.json` and `drizzle/` are generated; CI fails when either is stale.
- Files stay under 500 lines.
