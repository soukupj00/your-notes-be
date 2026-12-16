# Péče o server

Jak YourNotes zálohovat a obnovit, jak ho aktualizovat, co dělat se zapomenutým heslem a jak opravit, co nefunguje.
Každý příkaz spouštějte v terminálu na počítači, ve složce `yournotes` z [návodu k nastavení](setup.md).

## Zálohování

Všechno, co YourNotes ví, je uložené uvnitř Dockeru, ve svazku Dockeru (volume): úložném prostoru, který Docker pro server drží odděleně od vašich vlastních souborů.
Záloha ho zkopíruje do složky `backups` vedle vašeho nastavení, odkud ji můžete přenést na USB disk nebo jiný počítač.
Tato kopie obsahuje každý účet, poznámku, štítek a přílohu (fotku, nahrávku nebo soubor přidaný k poznámce).

Poprvé tuto složku vytvořte a předejte ji účtu číslo 1000, pod kterým YourNotes uvnitř Dockeru běží:

```bash
mkdir -p backups && sudo chown 1000:1000 backups
```

Teď vytvořte zálohu:

```bash
docker compose run -T --rm -v "$PWD/backups:/backups" yournotes node dist/cli.js backup /backups/$(date +%F)
```

Vytvoří se složka pojmenovaná podle dnešního data, například `backups/2026-09-28`, a vypíše se „Backed up“ s počtem zkopírovaných záznamů každého druhu.
Zálohovat můžete klidně i ve chvíli, kdy se YourNotes používá.
Stejně to funguje i se záznamy v PostgreSQL nebo s přílohami v S3 bucketu ([PostgreSQL nebo S3 bucket](setup-backends.md)): složka obsahuje obojí.
Druhá záloha ve stejný den potřebuje jiný název, například `/backups/$(date +%F)-evening`.
Pokud se záloha zastaví v polovině, v její složce chybí `manifest.json`; složku smažte a příkaz spusťte znovu.

Zálohu smí číst jen tento účet, protože obsahuje úplně všechno, včetně odkazů pro sdílení.
Na většině počítačů je to váš vlastní účet; pokud ne, kopírování nebo mazání zálohy vyžaduje `sudo`:

```bash
sudo rm -r backups/2026-09-28
```

::: warning Nikdy nespouštějte `docker compose down -v`
`-v` smaže svazky Dockeru a s nimi každou poznámku, účet a přílohu na serveru.
Samotné `docker compose down` je bezpečné.
Jediná chvíle, kdy je `-v` namístě, je, když chcete všechno zahodit: viz [Začněte znovu od nuly](#zacnete-znovu-od-nuly).
:::

### Zálohování každou noc

cron je plánovač počítače: spouští příkaz v nastavených časech.
Chcete-li zálohovat každou noc ve 3:00, otevřete jeho seznam:

```bash
crontab -e
```

Poprvé se může zeptat, který editor použít; zvolte `nano`.
Na konec přidejte tento řádek a `/home/you/yournotes` v něm nahraďte svou složkou (vypíše ji příkaz `pwd`):

```bash
0 3 * * * cd /home/you/yournotes && docker compose run -T --rm -v "$PWD/backups:/backups" yournotes node dist/cli.js backup /backups/$(date +\%F)
```

`\%` je tam záměrně: plánovač ho potřebuje.
Staré zálohy se samy nemažou; čas od času je smažte.

## Obnova

::: warning Obnova nahradí všechno
Obnova vrátí celý server do okamžiku zálohy.
Všechno, co se zapsalo po ní, ze serveru zmizí, a zařízení přidaná po ní se odhlásí a je potřeba je přidat znovu.
Obnova je pro případ, kdy se data počítače ztratí nebo poškodí, ne pro vrácení jedné změny.
:::

```bash
# Nejdřív YourNotes zastavte: další řádek vymaže jeho data, i když ještě běží.
docker compose down
docker compose run --rm -v "$PWD/backups/2026-09-28:/backup:ro" yournotes sh -c 'rm -rf /data/* && node dist/cli.js restore /backup'
docker compose up -d
```

Do druhého řádku dejte datum zálohy, kterou chcete obnovit; příkaz vypíše „Restored“, nebo u poškozené zálohy oznámí, co je s ní špatně, a nenahraje z ní nic.
S PostgreSQL nebo S3 bucketem postupujte místo toho podle části [Obnova s PostgreSQL nebo bucketem](setup-backends.md#4-obnova-s-postgresql-nebo-bucketem).

## Aktualizace

Každé vydání má číslo verze, například `v0.2.0`; vydání jsou uvedená na <https://github.com/soukupj00/your-notes-be/releases>.
Ke starší verzi se nedá vrátit jinak než obnovou zálohy, takže každá aktualizace začíná zálohou.

1. [Vytvořte zálohu](#zalohovani).
   Zálohujte dřív, než upravíte `.env`; zálohu musí vytvořit verze, ze které odcházíte.
2. Otevřete nastavení (`nano .env`), změňte řádek `YOURNOTES_VERSION` na nové číslo a uložte.
3. Stáhněte soubory nového vydání přes ty staré, s novým číslem v prvním řádku:

   ```bash
   V=v0.2.0
   curl -fsSLO https://raw.githubusercontent.com/soukupj00/your-notes-be/$V/compose.yml
   curl -fsSLO https://raw.githubusercontent.com/soukupj00/your-notes-be/$V/compose.tailscale.yml
   curl -fsSLO https://raw.githubusercontent.com/soukupj00/your-notes-be/$V/Caddyfile
   curl -fsSLO https://raw.githubusercontent.com/soukupj00/your-notes-be/$V/.env.example
   ```

   Vaše vlastní nastavení je jen v `.env`, kterého se to nedotkne, takže o nic svého nepřijdete.
   `.env.example` ukazuje případná nová nastavení, která vydání přidalo.
   S Tailscale tím dostanete i verzi Tailscale z tohoto vydání; Tailscale běží vedle serveru a zůstane přihlášený.
4. Spusťte novou verzi:

   ```bash
   docker compose pull
   docker compose up -d
   ```

Server si při spuštění aktualizuje data sám.
Pro návrat nastavte `YOURNOTES_VERSION` zpět na staré číslo, stejným způsobem stáhněte soubory této verze a [obnovte](#obnova) zálohu.

## Zapomenuté heslo vlastníka

Spusťte:

```bash
docker compose exec yournotes node dist/cli.js reset-owner-password
```

Příkaz jednou vypíše nové heslo.
Přihlaste se jím a pak si ho zapište.
Zařízení, která už jsou přihlášená, zůstanou přihlášená.
Člen domácnosti, který zapomněl heslo, požádá vlastníka; ten otevře Nastavení, klepne nahoře na svůj účet, v části „Členové“ klepne u jména tohoto člena na „Nastavit nové heslo“ a nové heslo mu sdělí.

## Začněte znovu od nuly

Tímto postupem smažete server, který jste jen zkoušeli, a nastavíte ho znovu.
Smaže každou poznámku, účet a přílohu na serveru a nejde vrátit zpět; pokud na něm na něčem záleží, nejdřív [zálohujte](#zalohovani).

Samotné `docker compose down` a po něm `docker compose up -d` server jen restartuje a všechno zachová.
Nepomůže ani nová složka: data jsou uložená pod pevným názvem `yournotes`, ne ve složce.

1. Ve složce `yournotes` zastavte server a smažte jeho data:

   ```bash
   docker compose down -v
   ```

2. S Tailscale odeberte starý `yournotes` na stránce Machines, <https://login.tailscale.com/admin/machines>: otevřete nabídku na konci jeho řádku, zvolte „Remove“ a potvrďte.
   Přihlášení serveru k Tailscale se smazalo spolu s daty, takže by se další přihlášení jinak objevilo jako `yournotes-1`.
3. Na každém zařízení, které starý server otevřelo, smažte, co si prohlížeč pro jeho adresu uložil, aby se stará kopie aplikace a její poznámky nevrátily.
   V Chromu klikněte na ikonu vlevo od adresy, zvolte „Nastavení webu“ a pak „Smazat data“.
   Pokud jste si YourNotes nainstalovali jako aplikaci, odeberte i ji.
4. Spusťte server znovu podle [části 4 návodu](setup.md#4-spusteni), od `docker compose up -d`; složka i její `.env` mohou zůstat, jak jsou.
5. Při nastavení jen doma (3c) znovu [nastavte důvěru v certifikát](trust-the-certificate.md) na každém zařízení.
   Server si vytvořil nový a ten starý už neodpovídá.

## Když něco nefunguje

**Prohlížeč varuje, že připojení není soukromé.**
Při nastavení jen doma (3c) toto zařízení ještě nedůvěřuje certifikátu; [nastavte důvěru](trust-the-certificate.md) a na iPhonu zkontrolujte, že je zapnutý přepínač v Nastavení důvěryhodnosti certifikátů.
S Tailscale musí být `YOURNOTES_HOST` v `.env` přesně celé jméno serveru, které uvidíte, když na něj kliknete na stránce Machines, <https://login.tailscale.com/admin/machines>.
Pokud se tam server jmenuje `yournotes-1`, je tam pořád uvedený starší `yournotes`: ten starý odeberte a nový přejmenujte, jako v [části 4 návodu](setup.md#4-spusteni).
Zkontrolujte také, že je v administraci zapnuté HTTPS Certificates; po jeho zapnutí spusťte `docker compose restart caddy`.
Po změně `.env` spusťte `docker compose up -d`; pokud varování nezmizí, `docker compose logs caddy` ukáže, co se pokazilo.
S Tailscale nebo vlastní doménou varování nedovolí pokračovat: server prohlížečům na týden nařídí přijímat jen platný certifikát, takže opravit je třeba certifikát na serveru, ne zařízení.

**Odkaz z QR kódu se neotevře, nebo aplikace hlásí „Server se nepodařilo zastihnout“.**
Zařízení se k serveru nedostane: s Tailscale zkontrolujte, že je aplikace Tailscale zapnutá a ukazuje „Connected“; doma zkontrolujte, že je zařízení na domácí Wi-Fi, a ne na mobilních datech.
Pokud jsou s Tailscale všechna zařízení připojená a žádné se k serveru nedostane, restartujte Caddy:

```bash
docker compose restart caddy
```

Tailscale serveru sdílí síť s Caddy, takže když se Caddy restartuje sám, například po pádu, Tailscale o něj přijde, dokud tento příkaz nerestartuje oba.
Pokud to nepomůže, zkontrolujte, že je `yournotes` na stránce Machines, <https://login.tailscale.com/admin/machines>; pokud tam chybí nebo mu vypršel klíč, podívejte se na položku o tom níže.

**V Nastavení chybí tlačítko „Přihlásit se“.**
Tlačítko se objeví, jen když se aplikace spojila se serverem, který už má vlastníka.
Proč chybí, poznáte podle toho, co je místo něj nahoře v Nastavení.

- „Poznámky zůstávají v tomto zařízení“ s řádky „Zálohovat“ a „Synchronizovat s vlastním serverem“: aplikace nedostala od serveru odpověď.
  Zkontrolujte, že je v adresním řádku adresa vašeho serveru; kopie aplikace otevřená nebo nainstalovaná odjinud za sebou žádný server nemá.
  Pak ve stejném prohlížeči otevřete anonymní okno a v něm svou adresu s `/api` na konci, například `https://192.168.1.50/api`.
  Běžné okno se k tomuto ověření nehodí: jakmile si prohlížeč aplikaci uložil, odpovídá na tuto adresu sama aplikace a ukáže „nenalezeno“.
  V anonymním okně by se měla zobrazit stránka s textem, který začíná `{"_links"`.
  Pokud se nenačte nebo ukáže varování, zařízení se k serveru nedostane nebo nedůvěřuje jeho certifikátu: viz první dvě položky výše.
  Při nastavení jen doma (3c) to platí i pro počítač, na kterém server běží, a znovu pro každé zařízení poté, co jste [začali od nuly](#zacnete-znovu-od-nuly).
  Pokud se ten text zobrazí, je server v pořádku a v běžném okně běží stará uložená kopie aplikace: smažte data, která si prohlížeč pro tuto adresu uložil, a otevřete ji znovu.
- „Poznámky zůstávají v tomto zařízení“ jen s řádkem „Návod k nastavení“: server ještě nemá vlastníka.
  Vytvořte ho odkazem z `docker compose logs --tail 40 yournotes`, jako v [části 4 návodu](setup.md#4-spusteni).

**Stránka hlásí „Platnost tohoto odkazu vypršela, nebo už byl použit“.**
Každý odkaz funguje jen jednou.
Pokud jste už vlastníka vytvořili na jiném zařízení, je to v pořádku: [přidejte toto zařízení](setup.md#6-pridani-dalsich-zarizeni) z některého přihlášeného.
Odkaz z „Přidat zařízení“ nebo „Pozvat člena“ navíc po deseti minutách vyprší; klepněte na tlačítko znovu a dostanete nový.
Pokud vlastníka ještě nikdo nevytvořil, spusťte `docker compose restart yournotes`, počkejte pár sekund a použijte nový odkaz z `docker compose logs --tail 40 yournotes`.

**Odkaz vás vyzve k vytvoření účtu, ale nikdo vás nepozval.**
Účet vytvoří jen pozvánka z „Pozvat člena“, nebo úplně první odkaz pro vlastníka.
Jakýkoli jiný odkaz, který chce nové uživatelské jméno a heslo, vypršel nebo už byl použit: skončete a požádejte o nový odkaz.
Pokud budete pokračovat, stránka po odeslání jen ohlásí „Platnost tohoto odkazu vypršela, nebo už byl použit“.

**Stránka hlásí „Tento odkaz je neúplný“.**
Dlouhý kód za `#` se uřízl, což se stane, když se odkaz opisuje ručně nebo se zkopíruje jen zčásti.
Naskenujte raději QR kód, nebo zkopírujte celý odkaz.

**Poznámky se na druhém zařízení neobjevují.**
Zkontrolujte, že jsou obě zařízení uvedená v Nastavení na stránce vašeho účtu, v části „Zařízení“, a že se obě dostanou k serveru.
Zkontrolujte, že aplikace byla na obou otevřena ze stejné adresy ([Vytvoření vlastníka](setup.md#5-vytvoreni-vlastnika)): kopie nainstalovaná z jiné adresy se nesynchronizuje s ničím.
Synchronizace probíhá na pozadí; když přepnete do jiné aplikace a zpět, zkusí to hned znovu.

**`docker compose up -d` hlásí „address already in use“.**
Port 80 nebo 443 už na počítači používá jiný program, obvykle jiný webový server nebo vlastní stránka správy NAS.
Který to je, zjistíte takto:

```bash
sudo ss -ltnp | grep -E ':(80|443) '
```

Ten program zastavte, nebo YourNotes spusťte na jiném počítači.
S Tailscale server nepoužívá žádné porty počítače, takže tam tato chyba znamená, že Docker Compose je příliš starý na to, aby přečetl `compose.tailscale.yml`: podívejte se na položku o tom níže.

**`yournotes` chybí na stránce Machines v Tailscale, nebo mu vypršel klíč.**
Server není přihlášený do Tailscale.
Přihlaste ho znovu příkazem z [části 4 návodu](setup.md#4-spusteni):

```bash
docker compose exec tailscale tailscale up --hostname=yournotes
```

Otevřete odkaz, který vypíše, přihlaste se a počkejte na „Success.“.
Pak zkontrolujte stránku Machines a zvolte „Disable Key Expiry“, jako v té části.

Pokud chcete server přesunout k jinému účtu Tailscale, nebo jeho přihlášení začít znovu, nejdřív ho odhlaste:

```bash
docker compose exec tailscale tailscale logout
```

Na stránce Machines odeberte starý počítač: otevřete nabídku na konci jeho řádku, zvolte „Remove“ a potvrďte.
Pak znovu spusťte příkaz k přihlášení výše, přihlaste se účtem, který chcete, a zkontrolujte stránku Machines jako v části 4.
Týká se to jen přihlášení serveru do Tailscale, ne vašich poznámek.
Jiný účet má jiný název tailnetu, takže se adresa serveru změní: zapište novou do `YOURNOTES_HOST` v `.env` a spusťte `docker compose up -d`.
YourNotes se synchronizuje jen s adresou, ze které byl otevřen ([Vytvoření vlastníka](setup.md#5-vytvoreni-vlastnika)), takže každé zařízení je potřeba přidat znovu z nové adresy.
Otevřete ji na jednom zařízení a přihlaste se svým uživatelským jménem a heslem, pak přidejte ostatní podle [části 6](setup.md#6-pridani-dalsich-zarizeni).

**Příkaz k přihlášení hlásí `service "tailscale" is not running`.**
Řádek `COMPOSE_FILE` v `.env` pořád začíná `#`, takže se Tailscale nespustil.
Otevřete nastavení (`nano .env`), smažte `# ` na začátku tohoto řádku, uložte a server spusťte znovu:

```bash
docker compose up -d
```

Pak znovu spusťte příkaz k přihlášení z [části 4 návodu](setup.md#4-spusteni).

**`docker compose` skončí chybou, která uvádí `compose.tailscale.yml` nebo `!reset`.**
Docker na tomto počítači je příliš starý na to, aby přečetl `compose.tailscale.yml`, který vedle serveru spouští Tailscale.
Aktualizujte Docker: na Linuxu znovu spusťte instalační příkazy z [části 2 návodu](setup.md#2-nez-zacnete); na NAS aktualizujte jeho vlastní balíček Docker nebo Container; na Macu aktualizujte Docker Desktop.
Pak zkontrolujte, že `docker compose version` vypíše vyšší číslo, a znovu spusťte `docker compose up -d`.

**Log hlásí „No Owner yet“, přestože jste nastavení už dokončili.**
Log uchovává i zprávy z dřívějších spuštění; dívejte se jen na nejnovější řádky:

```bash
docker compose logs --tail 40 yournotes
```

Pokud i nejnovější spuštění hlásí „No Owner yet“, server startuje s prázdnými daty.
To se stane po `docker compose down -v`, který smaže všechna uložená data.
[Obnovou zálohy](#obnova) získáte poznámky zpět.
