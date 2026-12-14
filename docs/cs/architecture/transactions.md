# Transakce a zámky

Co slibují `transaction(fn)` a `accounts.lock` a jak tento slib dodržuje každá databáze.
Rozhraní je `src/store/Store.ts`; pravidla vynucuje `src/infra/guarded.ts`; mechanika leží v `src/infra/sqlite/` a `src/infra/postgres/`.
Experiment (spike), který tato pravidla odhalil, i to, co stojí, popisuje [ADR 0006](../adr/0006-records-and-bytes-sit-behind-two-async-interfaces.md).

## Pravidla na každé databázi

- Každé volání Store (úložiště záznamů) je asynchronní a `transaction(fn)` spouští `fn` proti `tx` vázanému na jednu transakci: commit, když se `fn` vyřeší (resolve), rollback a opětovné vyhození chyby, když skončí odmítnutím (reject).
- Uvnitř `fn` se používá jen její `tx`.
  Vnější Store tam vyhodí chybu (`guarded.ts`), protože pod SQLite by čekal na zámek, který drží jeho vlastní transakce, a pod PostgreSQL by běžel mimo transakci.
  `tx` ponechaný po skončení `fn` vyhodí chybu také.
  Metoda služby, která se připojuje k transakci jiné metody, dostává `tx` jako parametr.
- Čtení uvnitř transakce vidí, co ostatní commitnuli (READ COMMITTED), takže práce, která se nesmí prolínat s jiným požadavkem, si před prvním čtením vezme `accounts.lock(id, mode)`; čtení provedené dřív nevidí, co commitne předchozí držitel.
  `write` vylučuje všechny ostatní držitele, `read` jen zapisovatele.
- Uvnitř transakce žádné bajtové ani síťové I/O: pod SQLite zámek mezitím blokuje všechny ostatní požadavky.
  Signály živých aktualizací odcházejí až po commitu.
- Žádná chyba neopustí Store s citací hodnot svého dotazu; `guarded.ts` odstraní výpis parametrů z Drizzle a ponechá jen zprávu databáze.

Kdo bere jaký zámek:

| Práce | Zámek |
|---|---|
| odeslání změn (push) | `write` |
| stránka proudu změn (change feed) | `read` |
| vytvoření odkazu pro sdílení | `write` |
| vytvoření účtu z kódu, záznamy úklidu | transakce, bez zámku |

## SQLite

better-sqlite3 je synchronní na jednom spojení a Drizzle na něm odmítá asynchronní transakci.
Proto SQLite Store pouští každé volání, včetně celé `transaction(fn)`, přes jeden asynchronní zámek (`lock.ts`); vlastní `accounts.lock` tohoto Store je no-op, protože ten jeden zámek už drží všechny účty.

- `transaction(fn)` začíná `BEGIN IMMEDIATE`, takže když je databáze zaneprázdněná jiným procesem (CLI), čeká se u `BEGIN` až `busy_timeout` (5 s), místo aby transakce selhala uprostřed.
- `serverBackup.read` otevírá odložený `BEGIN`: nebere žádný zápisový zámek a pod WAL zapisovatelé z ostatních spojení pokračují, zatímco jeho snapshot nevidí žádný z jejich commitů.
  `serverBackup.write` je opět `BEGIN IMMEDIATE`.
- Soubor běží s WAL, zapnutými cizími klíči a `busy_timeout`; viz `client.ts`.
- Zámek instance je exkluzivní transakce držená otevřená na `yournotes.lock` vedle databáze (`instanceLock.ts`), takže druhý server na stejném `DATA_DIR` je při startu odmítnut, a berou ho i `restore` a `migrate`, takže odmítnou běžet, dokud běží server.
  Jádro ho uvolní spolu s procesem, takže spadlý server nikdy nezablokuje další start; soubor s PID by to nerozlišil, protože server má v každém kontejneru pid 1.

## PostgreSQL

Transakce izoluje databáze, takže kolem volání není žádný zámek; pool je spouští souběžně.

- `accounts.lock(id, 'write')` je `SELECT ... FOR NO KEY UPDATE` na řádku účtu, `'read'` je `FOR SHARE`.
  `NO KEY UPDATE` místo `UPDATE` proto, že řádek odkazující na účet (přihlášení, nahrání) bere pro svůj cizí klíč `KEY SHARE` a nemusí čekat na push.
- `serverBackup.read` běží v `REPEATABLE READ`, `READ ONLY`: jeden snapshot, který zápisy serveru nemění a na který ani nečekají.
- Dva advisory locky (`client.ts`): zámek instance na spojení, které server drží otevřené po celou dobu běhu, takže druhý server je při startu odmítnut, a berou ho i `restore` a `migrate`, takže odmítnou běžet, dokud běží server; a zámek migrací kolem `migrate`.
- PGlite, na kterém běží API testy, provádí vždy jen jednu transakci, takže souběh dvou pushů ukázat nemůže; [Testování](testing.md#skutecne-servery) je spouští na skutečném PostgreSQL.

Konflikty zámků mezi dvěma transakcemi na jednom účtu:

| drží \ chce | `write` | `read` | insert odkazující na účet |
|---|---|---|---|
| `write` | čeká | čeká | pokračuje |
| `read` | čeká | pokračuje | pokračuje |

## Záloha serveru

`backup <dir>` zapíše složku: jeden soubor JSON Lines na každý druh záznamu, bloby a `manifest.json`, který obsahuje verzi formátu, verzi serveru a počet pro každý druh (`src/modules/backup/format.ts`).
Manifest se zapisuje jako poslední, takže složka bez něj je nedokončená záloha a `restore` ji odmítne, stejně jako verzi formátu, kterou neumí číst, a jakýkoli nesouhlasící počet nebo velikost blobu.
Složka i její soubory jsou přístupné jen uživateli, který je vlastní, protože obsahují haše hesel a tokeny odkazů pro sdílení.

Všechny záznamy pocházejí z jednoho snapshotu přes `serverBackup.read`, který zápisy serveru nemění a na který ani nečekají; jak, popisuje část o každé databázi výše.
Bajty se kopírují až po skončení snapshotu, protože uvnitř transakce neprobíhá žádné bajtové I/O.
`restore` a `migrate` plní jen prázdný Store a úložiště blobů: nejdřív bajty, pak všechny záznamy v jednom `serverBackup.write`.
Při selhání smažou bajty, které zapsaly, takže opakovaný pokus najde cíl prázdný.
