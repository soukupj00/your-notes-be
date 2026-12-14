# Auth and security

How a Device signs in and stays signed in, what an anonymous visitor can reach, and what the server sends to keep the browser safe.
The code is `src/modules/sessions/`, `src/modules/pairing/`, `src/modules/shares/`, `src/http/auth.ts`, `src/http/sessionCookie.ts` and `src/http/security.ts`.
How a request passes the hooks, CSRF included, is in [HTTP](http.md).

## Signing in

`POST /api/session` signs a Device in with a username and password, or with a `device` Pairing Code that a signed-in Device showed.
A wrong username, password or code all get the same `401`, and a password check runs exactly one scrypt even for an unknown username, so the time it takes says nothing about which names exist (`verifyPassword` in `src/shared/passwords.ts`).

A sign-in opens a Session: a random token sent once as the cookie, of which the Store keeps only the SHA-256.
The Session lasts `SESSION_TTL_DAYS` (365) from sign-in and does not slide; its last-seen time, shown in the Devices list, is touched at most every five minutes.
The auth hook deletes an expired Session on sight and clears the cookie of any token that no longer resolves, so a revoked Device is signed out on its next request.
Public routes neither read nor clear the cookie.

The cookie is `__Host-yournotes_session`, `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/` and without `Domain`.
The `__Host-` prefix makes browsers refuse it otherwise, so a sibling subdomain cannot plant a Session of its own.
Routes marked `auth: 'owner'` also answer `403` to a member.

## Pairing Codes

A Pairing Code is a random secret behind a Pairing Link, stored only as its SHA-256, spent once, and good for one kind only ([ADR 0001](../adr/0001-the-owner-is-created-by-a-printed-pairing-link.md)):

| Kind | Minted by | Spent by | Lifetime |
|---|---|---|---|
| `setup` | the server at start, while it has no Owner | `POST /api/setup`, creating the Owner | until spent; replaced by a new one at every start |
| `device` | any signed-in Device | `POST /api/session` | 10 minutes |
| `invite` | the Owner | `POST /api/accounts`, creating a member | 10 minutes |

A code of another kind is never spent, so a `device` code cannot pass as an Invite.
Creating an Account spends the code before it checks the username, so only a holder of a good code learns whether a name is taken; a taken name rolls the spend back, so the code still works with another.
The daily sweep removes used and expired codes.

## Rate limits

Only the routes a stranger can reach are rate limited, per client IP and in the process (ADR 0006):

- 10 a minute on every route that checks a password or a Pairing Code: `POST /api/session`, `POST /api/setup` and `POST /api/accounts`.
- 60 a minute on the two public Share Link routes, enough to read a Note and its pictures.

Behind Caddy the client IP comes from `X-Forwarded-For`, which the server trusts only with `TRUST_PROXY`, on in `compose.yml`.

## Share Links

A Share Link lets anyone holding its token read one Note, read-only, without a Session.
The token is stored in clear so the person can copy the same link again ([ADR 0005](../adr/0005-share-link-tokens-are-stored-in-clear.md)).

- `GET /api/public/shares/:token` returns the Note, and `/api/public/shares/:token/blobs/:id` only the Attachments and thumbnails that Note lists.
- A revoked, unknown or trashed share, and a blob the Note does not list, all answer the same `404`.
- The daily sweep deletes shares whose Note has been purged; the public route already hides them before that.
- Request log lines mask the token after `/share/` and `/api/public/shares/` (`LOG_SERIALIZERS`), so a log shared when asking for help never gives a Note away.

## Security headers

Every answer carries these, from the `onSend` hook in `src/http/security.ts`; the Live Update stream, which skips `onSend`, writes them itself:

| Header | Value |
|---|---|
| `X-Content-Type-Options` | `nosniff` |
| `X-Frame-Options` | `DENY` |
| `Referrer-Policy` | `no-referrer` |
| `Cross-Origin-Opener-Policy` | `same-origin` |
| `Cross-Origin-Resource-Policy` | `same-origin` |
| `Permissions-Policy` | `camera=(), geolocation=(), microphone=(self)`, as voice notes record from the microphone |

The PWA's Content Security Policy is not a header: the frontend's build puts it in `index.html` as a `<meta>`.
Served Attachment bytes carry a sandboxing policy of their own, as [Blobs](blobs.md#download) describes.
HSTS comes from Caddy, one week, only in the `auto` TLS mode and only on a name with a public certificate: with Caddy's own CA, a lapsed or untrusted certificate would lock a Device out with no way to click through.

## What never reaches a log

- `loadConfig` in `src/config.ts` validates every variable at start and fails naming each bad one, never its value.
- `REDACT` in the same file lists where the database URL and the S3 secret key sit in a config or environment, and the pino logger made in `main.ts` redacts them.
- No Store error quotes its query's values, as [Transactions and locks](transactions.md) describes.
- A Server Backup line that fails to load is named by file and line number, never quoted, since it may hold a password or token hash.
