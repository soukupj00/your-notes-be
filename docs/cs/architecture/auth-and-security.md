# Přihlášení a zabezpečení

Jak se zařízení přihlásí a zůstane přihlášené, kam se dostane anonymní návštěvník a co server posílá, aby byl prohlížeč v bezpečí.
Kód je v `src/modules/sessions/`, `src/modules/pairing/`, `src/modules/shares/`, `src/http/auth.ts`, `src/http/sessionCookie.ts` a `src/http/security.ts`.
Jak požadavek prochází hooky, včetně CSRF, popisuje [HTTP](http.md).

## Přihlášení

`POST /api/session` přihlásí zařízení uživatelským jménem a heslem, nebo párovacím kódem druhu `device`, který ukázalo přihlášené zařízení.
Špatné uživatelské jméno, heslo i kód dostanou stejné `401` a kontrola hesla spustí přesně jeden scrypt i pro neznámé uživatelské jméno, takže z doby odpovědi nejde poznat, která jména existují (`verifyPassword` v `src/shared/passwords.ts`).

Přihlášení otevře relaci: náhodný token, který se jednou pošle jako cookie a ze kterého Store uchovává jen SHA-256.
Relace platí `SESSION_TTL_DAYS` (365) od přihlášení a neprodlužuje se; čas poslední aktivity, zobrazený v seznamu zařízení, se aktualizuje nejvýš jednou za pět minut.
Auth hook smaže prošlou relaci, jakmile na ni narazí, a vymaže cookie s každým tokenem, který už k žádné relaci nevede, takže odebrané zařízení se odhlásí při svém dalším požadavku.
Veřejné routy cookie nečtou ani nemažou.

Cookie je `__Host-yournotes_session`, `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/` a bez `Domain`.
Prefix `__Host-` zařídí, že prohlížeče cookie s jinými atributy odmítnou, takže sousední subdoména nemůže podstrčit vlastní relaci.
Routy označené `auth: 'owner'` navíc odpovídají členovi `403`.

## Párovací kódy

Párovací kód je náhodné tajemství za párovacím odkazem, uložené jen jako SHA-256, použitelné jednou a platné jen pro jeden druh ([ADR 0001](../adr/0001-the-owner-is-created-by-a-printed-pairing-link.md)):

| Druh | Vydává ho | Spotřebuje ho | Platnost |
|---|---|---|---|
| `setup` | server při startu, dokud nemá vlastníka | `POST /api/setup`, které vytvoří vlastníka | do použití; při každém startu ho nahradí nový |
| `device` | kterékoli přihlášené zařízení | `POST /api/session` | 10 minut |
| `invite` | vlastník | `POST /api/accounts`, které vytvoří člena | 10 minut |

Kód jiného druhu se nikdy nespotřebuje, takže kód `device` nemůže projít jako pozvánka.
Vytvoření účtu spotřebuje kód dřív, než zkontroluje uživatelské jméno, takže jen držitel platného kódu se dozví, zda je jméno obsazené; obsazené jméno spotřebování vrátí zpět, takže kód pak funguje s jiným jménem.
Denní úklid odstraňuje použité a prošlé kódy.

## Rate limity

Rate limit mají jen routy, na které dosáhne cizí člověk, a to podle IP klienta a v procesu (ADR 0006):

- 10 za minutu na každé routě, která kontroluje heslo nebo párovací kód: `POST /api/session`, `POST /api/setup` a `POST /api/accounts`.
- 60 za minutu na obou veřejných routách odkazů pro sdílení, což stačí k přečtení poznámky a jejích obrázků.

Za Caddy pochází IP klienta z `X-Forwarded-For`, kterému server věří jen s `TRUST_PROXY`, zapnutým v `compose.yml`.

## Odkazy pro sdílení

Odkaz pro sdílení dovolí komukoli, kdo má jeho token, číst jednu poznámku, jen pro čtení a bez relace.
Token se ukládá v čitelné podobě, aby mohl člověk tentýž odkaz zkopírovat znovu ([ADR 0005](../adr/0005-share-link-tokens-are-stored-in-clear.md)).

- `GET /api/public/shares/:token` vrací poznámku a `/api/public/shares/:token/blobs/:id` jen přílohy a miniatury, které tato poznámka uvádí.
- Zrušené, neznámé sdílení i sdílení poznámky v koši, stejně jako blob, který poznámka neuvádí, dostanou totéž `404`.
- Denní úklid maže sdílení, jejichž poznámka byla trvale smazána; veřejná routa je už předtím skrývá.
- Řádky logu požadavků maskují token za `/share/` a `/api/public/shares/` (`LOG_SERIALIZERS`), takže log sdílený při žádosti o pomoc nikdy neprozradí poznámku.

## Bezpečnostní hlavičky

Každá odpověď je nese z hooku `onSend` v `src/http/security.ts`; stream živých aktualizací, který `onSend` přeskakuje, je zapisuje sám:

| Hlavička | Hodnota |
|---|---|
| `X-Content-Type-Options` | `nosniff` |
| `X-Frame-Options` | `DENY` |
| `Referrer-Policy` | `no-referrer` |
| `Cross-Origin-Opener-Policy` | `same-origin` |
| `Cross-Origin-Resource-Policy` | `same-origin` |
| `Permissions-Policy` | `camera=(), geolocation=(), microphone=(self)`, protože hlasové poznámky nahrávají z mikrofonu |

Content Security Policy pro PWA není hlavička: frontendový build ji vkládá do `index.html` jako `<meta>`.
Servírované bajty příloh nesou vlastní sandboxovací politiku, jak popisují [Bloby](blobs.md#stahovani).
HSTS posílá Caddy, na jeden týden, jen v režimu TLS `auto` a jen pro jméno s veřejným certifikátem: s vlastní CA Caddy by prošlý nebo nedůvěryhodný certifikát zařízení zablokoval a nešlo by ho proklikat.

## Co se nikdy nedostane do logu

- `loadConfig` v `src/config.ts` při startu zvaliduje každou proměnnou a selže s názvem každé chybné, nikdy s její hodnotou.
- `REDACT` ve stejném souboru vyjmenovává, kde v konfiguraci nebo prostředí leží URL databáze a tajný klíč S3, a pino logger vytvořený v `main.ts` je skryje.
- Žádná chyba Store necituje hodnoty svého dotazu, jak popisují [Transakce a zámky](transactions.md).
- Řádek zálohy serveru, který se nepodaří načíst, se označí souborem a číslem řádku, nikdy se necituje, protože může obsahovat haš hesla nebo tokenu.
