# Pro vývojáře

Server je aplikace ve Fastify v TypeScriptu, která udržuje poznámky domácnosti v souladu napříč jejími zařízeními a ze stejného originu servíruje sestavenou aplikaci.
Běží jako jeden proces Node 24 v kontejneru, před kterým stojí Caddy kvůli TLS ([ADR 0004](../adr/0004-the-backend-image-takes-the-pwa-from-the-frontend-image.md)).
Aplikace má [vlastní repozitář](https://github.com/soukupj00/your-notes-fe) a [vlastní stránky pro vývojáře](https://soukupj00.github.io/your-notes-fe/cs/developers/).

## Jak je postavený

Každá funkce je modul v `src/modules/<feature>/`: `routes.ts` řeší jen HTTP, `service.ts` drží pravidla a `presenter.ts` převádí záznamy na HAL těla ([ADR 0007](../adr/0007-a-feature-is-a-module-of-routes-a-service-and-presenters.md)).
`server.ts` sestaví každou službu jednou a předá je routám, a `buildServer()` nikdy neposlouchá, takže testy ovládají skutečnou aplikaci přes `app.inject()`.

Služby se k záznamům dostanou jen přes asynchronní rozhraní `Store` a k bajtům jen přes `BlobStore` ([ADR 0006](../adr/0006-records-and-bytes-sit-behind-two-async-interfaces.md)).
SQLite a soubory na disku jsou výchozí, PostgreSQL a S3 bucket druhé implementace, a driver nebo SDK importuje jen `src/infra/`, což vynucuje Biome.
Pravidla synchronizace v `src/modules/sync/decide.ts` jsou čisté funkce a `src/contract/index.ts` obsahuje Zod schémata, která si aplikace stahuje do svého repozitáře.

## Vývoj

Potřebuje Node 24 a pnpm přes corepack (`corepack enable`).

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

CI selže, když je `docs/openapi.json` nebo migrace zastaralá.
Dvě proměnné přidají do testů skutečný PostgreSQL a S3 a bez nich se tyto testy přeskočí; podrobnosti jsou v [Testování](../architecture/testing.md).

`pnpm dev` servíruje jen API, dokud v `./public` není sestavená PWA, například `cp -r ../ni-dip-fe/dist public`, kde `../ni-dip-fe` je repozitář frontendu checkoutnutý vedle tohoto.
Reference API je na `/api/docs`; tentýž dokument je na stránce [API](api.md) a je commitnutý jako `docs/openapi.json` pro import do libovolného HTTP klienta.

### Vyzkoušení na telefonu

Telefony spouštějí aplikaci jen přes `https`; [Lokální nastavení](local-setup.md#vyzkouseni-na-telefonu) dá vývojovému serveru skutečný certifikát přes Tailscale a ukazuje také, jak spustit image bez Caddy.

## Vydání

1. Nejdřív otagujte frontend jako `v0.x.y` a počkejte na jeho image: backendový tag se sestavuje nad frontendovým image se stejným tagem ([ADR 0004](../adr/0004-the-backend-image-takes-the-pwa-from-the-frontend-image.md)).
2. Zvyšte `version` v `package.json`, nastavte `YOURNOTES_VERSION` v `.env.example` na nový tag a změňte tag v řádcích s `curl` v [návodu k nastavení](../setup.md#4-spusteni), v [návodu pro Mac](../setup-mac.md) a v [rychlém startu](../quick-start.md), anglicky i česky.
   Spusťte `pnpm openapi`, protože popis API nese číslo verze, a upravte verzi, kterou čeká test `/health`; mergněte do `main`.
3. Otagujte tento commit jako `v0.x.y` a pushněte tag; CI sestaví image pro amd64 a arm64, obě otestuje smoke testy a publikuje je pod tímto tagem.

Každý push do `main` také publikuje tento web na GitHub Pages.

## Čtěte dál

- [API](api.md): HAL, problem details, session cookie, synchronizační routy a úplná reference.
- [Lokální nastavení](local-setup.md): image bez Caddy a vývojový server na telefonu.
- [Architektura](../architecture/), jedna krátká stránka na téma: [Struktura](../architecture/structure.md), [Přidání Store](../architecture/adding-a-store.md), [Synchronizace](../architecture/sync.md), [Transakce a zámky](../architecture/transactions.md), [Bloby](../architecture/blobs.md), [HTTP](../architecture/http.md), [Přihlášení a zabezpečení](../architecture/auth-and-security.md) a [Testování](../architecture/testing.md).
- [Rozhodnutí](../adr/): co se v tomto repozitáři rozhodlo a proč.
