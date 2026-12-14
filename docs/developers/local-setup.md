# Local setup

Two ways to run the server on your own machine beyond `pnpm dev`: the image without Caddy, and the dev server on your phone.
Running it for real, with Caddy, is [the setup guide](../setup.md).

## The image without Caddy

`docker compose --profile local build` builds the image from this checkout through `compose.override.yml`, which only developers have.
Compose merges that file in only while `COMPOSE_FILE` is unset.
Set `FE_IMAGE` in `.env` if the frontend image cannot be pulled.
To try the server alone on `http://localhost:3000`:

```bash
docker compose --profile local up yournotes-local
```

`--profile` replaces `COMPOSE_PROFILES`, so if `.env` sets it, name those profiles too, for example `docker compose --profile local --profile postgres up yournotes-local`; otherwise the server waits for a database that never starts.
Stop it with the same flags: `docker compose --profile local down`, or `docker compose --profile local --profile postgres down`.
A plain `docker compose down` leaves it behind without its network, and its next start fails.
Never add `local` to `COMPOSE_PROFILES`, or `docker compose up -d` starts a second server on the same data.

## Try it on your phone

Phones only run the app over `https`, so `http://localhost:3000` is not enough.
With Tailscale on this machine and the phone, and HTTPS Certificates turned on for the tailnet, `tailscale serve` gives the dev server a real certificate without Docker:

```bash
# 1. Build the app and let the server serve it; repeat after every frontend change
(cd ../ni-dip-fe && pnpm build) && rm -rf public && cp -r ../ni-dip-fe/dist public

# 2. Start the server with the machine's tailnet name, so the Pairing Link points there
PUBLIC_URL=https://<machine>.<tailnet>.ts.net TRUST_PROXY=true pnpm dev

# 3. In a second terminal, once: https on the tailnet name, forwarded to port 3000
sudo tailscale serve --bg 3000
```

The machine's full name is on the Machines page of the Tailscale admin console, or in `tailscale serve status`.
The first time, `tailscale serve` prints a link to enable Serve on the tailnet; open it and run the command again.
Leave Funnel off: it would put the dev server on the public internet.

Open the Pairing Link from the log on the first Device to create the Owner; it works once.
Add every other Device from a signed-in one, under Settings, Account, Devices, "Add a Device".
`./data` keeps the accounts across restarts; delete it to start over.
`sudo tailscale serve --https=443 off` stops serving.
