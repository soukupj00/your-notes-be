# Lokální nastavení

Dva způsoby, jak spustit server na vlastním počítači i jinak než přes `pnpm dev`: image bez Caddy a vývojový server na telefonu.
Ostrý provoz s Caddy popisuje [návod k nastavení](../setup.md).

## Image bez Caddy

`docker compose --profile local build` sestaví image z tohoto checkoutu přes `compose.override.yml`, který mají jen vývojáři.
Compose tento soubor přimíchá jen tehdy, když není nastavené `COMPOSE_FILE`.
Pokud image frontendu nelze stáhnout, nastavte `FE_IMAGE` v `.env`.
Server samotný na `http://localhost:3000` vyzkoušíte takto:

```bash
docker compose --profile local up yournotes-local
```

`--profile` nahrazuje `COMPOSE_PROFILES`, takže pokud ho `.env` nastavuje, uveďte i tyto profily, například `docker compose --profile local --profile postgres up yournotes-local`; jinak server čeká na databázi, která se nikdy nespustí.
Zastavte ho se stejnými přepínači: `docker compose --profile local down`, nebo `docker compose --profile local --profile postgres down`.
Prosté `docker compose down` ho nechá na místě, ale bez jeho sítě, a jeho další spuštění selže.
Nikdy nepřidávejte `local` do `COMPOSE_PROFILES`, jinak `docker compose up -d` spustí nad stejnými daty druhý server.

## Vyzkoušení na telefonu

Telefony spouštějí aplikaci jen přes `https`, takže `http://localhost:3000` nestačí.
S Tailscale na tomto počítači i na telefonu a se zapnutými HTTPS Certificates pro tailnet dá `tailscale serve` vývojovému serveru skutečný certifikát bez Dockeru:

```bash
# 1. Build the app and let the server serve it; repeat after every frontend change
(cd ../ni-dip-fe && pnpm build) && rm -rf public && cp -r ../ni-dip-fe/dist public

# 2. Start the server with the machine's tailnet name, so the Pairing Link points there
PUBLIC_URL=https://<machine>.<tailnet>.ts.net TRUST_PROXY=true pnpm dev

# 3. In a second terminal, once: https on the tailnet name, forwarded to port 3000
sudo tailscale serve --bg 3000
```

Celé jméno počítače je na stránce Machines v administrační konzoli Tailscale nebo ve výstupu `tailscale serve status`.
Při prvním spuštění `tailscale serve` vypíše odkaz pro povolení Serve v tailnetu; otevřete ho a příkaz spusťte znovu.
Funnel nechte vypnutý: vystavil by vývojový server na veřejný internet.

Na prvním zařízení otevřete párovací odkaz z logu, čímž vytvoříte vlastníka; funguje jednou.
Každé další zařízení přidejte z přihlášeného zařízení v Nastavení, Účet, Zařízení, „Přidat zařízení“.
`./data` uchovává účty i po restartu; smažte ho, chcete-li začít znovu.
`sudo tailscale serve --https=443 off` servírování ukončí.
