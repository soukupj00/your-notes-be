# Struktura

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

## Pravidla

- Soubor s routami řeší jen HTTP: schémata, autentizaci, stavové kódy, cookies a hlavičky.
- Služba (service) je třída, která dostane vše potřebné v konstruktoru a o Fastify nic neví (ADR 0007).
- `server.ts` sestaví každou službu jednou a předá je routám jako `app.services`.
- Služby vyhazují chyby ze `shared/errors.ts` a `http/errors.ts` z nich dělá problem details.
  `sendProblem` zůstává hookům, handleru pro nenalezené cesty a routám pro bloby, jejichž předčasné odpovědi popisuje [`http.md`](http.md).
- Žádný soubor s routami neimportuje jiný; co sdílejí dvě funkční oblasti, žije v `http/`, `shared/` nebo v presenteru.
- Služby se k záznamům dostávají jen přes asynchronní `Store` (úložiště záznamů, ADR 0006), tvarovaný podle domény, a jeho záznamy nenesou žádné SQL nully ani typy Drizzle.
- Jen `src/infra/` importuje `drizzle-orm`, `better-sqlite3`, `pg`, `@electric-sql/pglite` nebo `@aws-sdk/*` (kontraktové sady to smějí kvůli přípravě skutečných backendů) a nic pod `src/modules/`, `src/http/`, `src/store/` ani `src/shared/` neimportuje `src/infra/`; jinak build shodí pravidlo `noRestrictedImports` v Biome.
- `infra/open.ts` načítá PostgreSQL a S3 dynamickým `import()`, takže instalace se SQLite a diskem jejich ovladače nikdy nenačte.
- Práce, která se nesmí prolínat s jiným požadavkem, běží v jedné `transaction(fn)` a před prvním čtením si vezme `accounts.lock`; uvnitř se používá jen `tx` a neprobíhá žádné bajtové ani síťové I/O.
  Pravidla a to, jak je dodržuje každá databáze, popisuje [`transactions.md`](transactions.md).
- Záloha serveru čte všechny záznamy v jednom snapshotu a zapisuje jen do prázdného Store, jak popisuje [`transactions.md`](transactions.md#zaloha-serveru).
- `buildServer()` dostává konfiguraci, Store a BlobStore jako argumenty a nikdy nevolá `listen()`.
- Testy spouštějí skutečnou aplikaci přes `app.inject()` proti skutečnému Store, nikdy proti mocku, a unit test leží vedle toho, co testuje.
  Dva projekty Vitestu, kontraktové sady a proměnné, které přidávají skutečný PostgreSQL a S3, popisuje [`testing.md`](testing.md).
- `src/contract/index.ts` importuje jen `zod`, protože běží i v prohlížeči.
- Požadavky se validují na hranici schématy z kontraktu a každá chyba odchází jako problem details podle RFC 9457.
- `docs/openapi.json` a `drizzle/` jsou generované; CI selže, když je některý z nich zastaralý.
- Soubory mají méně než 500 řádků.
