# Adding a Store

Records sit behind the `Store` interface and bytes behind `BlobStore` (ADR 0006).
SQLite and PostgreSQL are the worked examples of the first, disk and S3 of the second.
Adding another backend touches three places and nothing in `src/modules/` or `src/http/`.

## 1. Implement the interface

Put the implementation in `src/infra/<name>/`, the only place allowed to import its driver; Biome's `noRestrictedImports` fails the build otherwise.
Add the driver's package to both lists in `biome.json`: the top-level one, and the one in the override for `src/modules/**`, `src/http/**`, `src/store/**` and `src/shared/**`, which replaces it there.
A Store implements `src/store/Store.ts` and returns the plain records of `src/store/records.ts`: no SQL nulls, no driver types.
For a SQL database that means its own Drizzle schema mirroring the other two, its own migrations under `drizzle/<name>/` with a drizzle-kit config of its own added to `pnpm db:generate`, and its own queries; `src/infra/rows.ts` already maps rows to records when the schema gives the same rows.

Every Store keeps the rules of [Transactions and locks](transactions.md): async calls, one `tx` per `transaction(fn)`, `accounts.lock`, no error quoting its query's values, and one instance per server.
Wrapping the Store in `guarded()` from `src/infra/guarded.ts` enforces the `tx` rules for free; each group must then be a plain object of functions that do not use `this`, because `guarded()` calls them unbound.
A database that runs one transaction at a time, like SQLite behind its lock, implements `accounts.lock` as nothing.
Beyond those, `Store.ts` documents what a new Store must also do:

- Timestamps are ISO 8601 text, compared as strings.
- A unique-key violation never escapes as a driver error: a taken username throws `UsernameTaken`, a blob recorded twice is a no-op, and minting a Share Link holds the Account so a second mint finds the first.
- Drizzle's `DrizzleQueryError` quotes every parameter, so `guarded()` replaces it with the database's own message, kept as is because validation at the boundary keeps out the malformed values a database would quote ("invalid input syntax"); a driver that quotes values elsewhere needs the same.
- Engine-specific SQL stays in the Store.
- The instance lock refuses a second server at startup and is taken by `restore` and `migrate` too (`StoreOptions.oneInstance` in `src/infra/open.ts`); the two existing locks are `holdInstanceLock` in `src/infra/postgres/client.ts` and `src/infra/sqlite/instanceLock.ts`.
- The `serverBackup` group reads every table whole in one snapshot and writes a whole Server Backup into an empty Store in one transaction, as [the Server Backup](transactions.md#the-server-backup) describes.
  Each existing one, in its own `serverBackup.ts`, maps the kinds of `BACKUP_KINDS` to its tables and reads a page in primary-key order; `recordsOf` and `writeEach` in `src/infra/rows.ts` do the rest.

A BlobStore implements `src/store/BlobStore.ts` in `src/infra/blobs/<name>.ts`: write-once bytes by id, a size check before a write counts, and a listing for the sweep.

## 2. Pass the contract suite

Add the new backend to `eachStore()` in `src/test/storeContract.ts`, which every Store contract file runs on, and to the list of `serverBackup.contract.test.ts`, or of `blobStore.contract.test.ts` for a BlobStore.
A backend that needs a server runs only when a `*_TEST_*` variable points at one, as [Testing](testing.md#real-servers) describes for PostgreSQL and S3.
Never weaken a contract test to make an implementation pass; when the new backend needs a new method, every implementation gets it and the contract tests it.

If the database runs transactions side by side, cover it in `src/test/concurrency.test.ts` as well; that file runs against PostgreSQL only and has no list of backends, so give it one, or a block of its own for the new database.
To run the whole API suite on the new Store, give `testStore()` in `src/test/helpers.ts` a branch for it and add a Vitest project in `vitest.config.ts`, as PGlite has.
`otherStore()` in `src/test/serverBackup.test.ts` is hard-wired to cross between SQLite and PGlite; give it a branch too, so the API-level backup tests cross into the new Store.

## 3. Wire it in

`src/infra/open.ts` chooses the Store and BlobStore from the config, for both `main.ts` and `cli.ts`.
Add a branch there that loads the new backend with a dynamic `import()`, so an install that does not choose it never loads its driver.
Its switches have no default case, so `tsc` names each one to extend: `openStore` or `openBlobStore`, and `storeLocation` or `blobStoreLocation`, which tell `migrate` whether a target is another place.
Add its settings to `src/config.ts` (validated, named but never echoed in errors, and added to `REDACT` if they carry a secret), `compose.yml`, `.env.example` and `docs/setup-backends.md`.
