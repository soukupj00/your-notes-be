# For developers

The server is a Fastify app in TypeScript that keeps a household's Notes in step across their Devices and serves the built app from the same origin.
It runs as one Node 24 process in a container, with Caddy in front for TLS ([ADR 0004](../adr/0004-the-backend-image-takes-the-pwa-from-the-frontend-image.md)).
The app lives in [its own repository](https://github.com/soukupj00/your-notes-fe), with [its own developer pages](https://soukupj00.github.io/your-notes-fe/developers/).

## How it is made

Each feature is a module under `src/modules/<feature>/`: `routes.ts` speaks HTTP only, `service.ts` holds the rules, and `presenter.ts` turns records into HAL bodies ([ADR 0007](../adr/0007-a-feature-is-a-module-of-routes-a-service-and-presenters.md)).
`server.ts` builds every service once and hands them to the routes, and `buildServer()` never listens, so the tests drive the real app over `app.inject()`.

Services reach records only through the async `Store` interface and bytes only through `BlobStore` ([ADR 0006](../adr/0006-records-and-bytes-sit-behind-two-async-interfaces.md)).
SQLite and files on disk are the defaults, PostgreSQL and an S3 bucket the second implementations, and only `src/infra/` imports a driver or SDK, which Biome enforces.
The sync rules in `src/modules/sync/decide.ts` are pure functions, and `src/contract/index.ts` holds the Zod schemas the app pulls into its own repository.

## Develop

Needs Node 24 and pnpm through corepack (`corepack enable`).

```bash
pnpm install
pnpm dev          # http://localhost:3000, data in ./data
pnpm test
pnpm check        # Biome: lint and format
pnpm typecheck    # the tests too; the build leaves them out
pnpm openapi      # regenerate docs/openapi.json after an API change
pnpm db:generate  # a migration for both databases after a schema change
pnpm docs:dev     # this site
```

CI fails when `docs/openapi.json` or a migration is stale.
Two variables add a real PostgreSQL and S3 to the tests, and without them those tests are skipped; [Testing](../architecture/testing.md) has the details.

`pnpm dev` serves the API only until a built PWA is in `./public`, for example `cp -r ../ni-dip-fe/dist public`, where `../ni-dip-fe` is the frontend repository checked out next to this one.
The API reference is at `/api/docs`; the same document is on [The API](api.md) page and committed as `docs/openapi.json` for import into any HTTP client.

### Try it on your phone

Phones only run the app over `https`; [Local setup](local-setup.md#try-it-on-your-phone) gives the dev server a real certificate through Tailscale, and also runs the image without Caddy.

## Release

1. Tag the frontend `v0.x.y` first and wait for its image: a backend tag builds on the frontend image of the same tag ([ADR 0004](../adr/0004-the-backend-image-takes-the-pwa-from-the-frontend-image.md)).
2. Bump `version` in `package.json`, set `YOURNOTES_VERSION` in `.env.example` to the new tag, and change the tag in the `curl` lines of [the setup guide](../setup.md#4-start-it), [the Mac guide](../setup-mac.md) and [the quick start](../quick-start.md), in English and Czech.
   Run `pnpm openapi`, since the API description carries the version, and update the version the health test expects; merge to `main`.
3. Tag that commit `v0.x.y` and push the tag; CI builds the image for amd64 and arm64, smoke-tests both and publishes them under that tag.

Every push to `main` also publishes this site to GitHub Pages.

## Read on

- [The API](api.md): HAL, problem details, the session cookie, the sync routes, and the full reference.
- [Local setup](local-setup.md): the image without Caddy, and the dev server on your phone.
- [Architecture](../architecture/), one short page per topic: [Structure](../architecture/structure.md), [Adding a Store](../architecture/adding-a-store.md), [Sync](../architecture/sync.md), [Transactions and locks](../architecture/transactions.md), [Blobs](../architecture/blobs.md), [HTTP](../architecture/http.md), [Auth and security](../architecture/auth-and-security.md) and [Testing](../architecture/testing.md).
- [Decisions](../adr/): what was decided in this repository, and why.
