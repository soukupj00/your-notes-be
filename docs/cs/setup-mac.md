# Nastavení na Macu

Tato stránka vás provede nastavením serveru YourNotes na Macu, ať má čip Apple silicon, nebo Intel.
Popisuje jen to, co je na Macu jinak; pro všechno ostatní vás pošle do [návodu k nastavení](setup.md).
Telefony a notebooky používají YourNotes stejně, ať server běží na jakémkoli počítači.

Každý příkaz opište přesně tak, jak je napsaný.
Řádky začínající `#` uvnitř rámečku s příkazy jsou vysvětlivky, ne příkazy.

## 1. Než začnete

Budete potřebovat:

- Mac, který je doma a zůstává zapnutý, s alespoň 4 GB paměti.
  Potřebuje jednu ze tří nejnovějších hlavních verzí macOS, protože Docker Desktop, který server spouští, podporuje jen ty.
- 20 až 30 minut.

Příkazy budete psát do Terminálu, aplikace, ve které se Macu zadávají příkazy.
Otevřete ho tak, že v řádku nabídek nahoře na obrazovce kliknete na Spotlight (lupu), napíšete `Terminal` a kliknete na Terminál.
Nebo otevřete složku Aplikace, v ní Utility, a dvakrát klikněte na Terminál.
Otevře se ve vaší domovské složce, a právě tam kroky níže YourNotes uloží.

### Nenechte Mac usnout

Mac v režimu spánku vaše poznámky nesynchronizuje, proto mu nedovolte, aby sám usínal:

- **MacBook**: otevřete Nastavení systému, klikněte na Baterie, pak na Volby (Options) a zapněte „Zakázat automatické uspání při napájení z adaptéru, když je monitor vypnutý“ (Prevent automatic sleeping on power adapter when the display is off).
  Nechte ho připojený k napájecímu adaptéru.
- **iMac, Mac mini, Mac Studio nebo Mac Pro**: otevřete Nastavení systému, klikněte na Energie (Energy) a zapněte „Zakázat automatické uspání, když je monitor vypnutý“ (Prevent automatic sleeping when the display is off).

Obrazovka se přesto může vypínat; to nevadí.
Starší verze macOS tato nastavení pojmenovávají trochu jinak; vyhledejte v Nastavení systému „spánek“, v anglickém macOS „sleep“.

Zavřením víka MacBook usne.
Nechte víko otevřené, nebo připojte externí displej, klávesnici a myš: s připojeným displejem MacBook běží dál i se zavřeným víkem.

### Instalace Docker Desktopu

Docker Desktop je Docker pro Mac: spouští server v uzavřené krabičce, takže se nic jiného na Macu nezmění.
Pro osobní použití, vzdělávání, nekomerční open source projekty a malé firmy (méně než 250 zaměstnanců a roční tržby pod 10 milionů dolarů) je zdarma; větší firmy potřebují placené předplatné.

1. Zjistěte, jaký čip váš Mac má: otevřete nabídku Apple a pak O tomto Macu.
   Položka Čip (anglicky Chip) znamená Apple silicon; položka Procesor (Processor) s názvem od Intelu znamená čip Intel.
2. Na <https://docs.docker.com/desktop/setup/install/mac-install/> podle toho stáhněte „Docker Desktop for Mac with Apple silicon“, nebo „Docker Desktop for Mac with Intel chip“.
3. Dvakrát klikněte na stažený `Docker.dmg` a přetáhněte ikonu Dockeru do složky Aplikace.
4. Otevřete Docker ze složky Aplikace a přijměte podmínky Dockeru; bez toho Docker Desktop neběží.
5. Klikněte na ikonu Dockeru v řádku nabídek nahoře na obrazovce a pak na Settings.
   V části General zapněte „Start Docker Desktop when you sign in to your computer“ a klikněte na Apply.

YourNotes běží jen tehdy, když běží Docker Desktop.
Když se Mac restartuje, například po aktualizaci macOS nebo po výpadku proudu, YourNotes se znovu spustí, až když se k Macu někdo přihlásí.
Tomu předejdete automatickým přihlašováním: otevřete Nastavení systému, klikněte na Uživatelé a skupiny (Users & Groups) a v nabídce „Automaticky se přihlašovat jako“ (Automatically log in as) vyberte svůj účet.
Není k dispozici, když je zapnutý FileVault, a kdokoli, kdo Mac restartuje, se pak dostane do vašeho účtu.

Jestli je Docker připravený, ověříte tímto příkazem v Terminálu:

```bash
docker compose version
```

Měl by vypsat `Docker Compose version` a za tím číslo.
Každý příkaz `docker compose` v těchto návodech funguje na Macu stejně.

Pokud je zapnutý firewall macOS (Nastavení systému, Síť, Firewall) a macOS se zeptá, jestli smí Docker přijímat příchozí síťová připojení, klikněte na Povolit (Allow).
Jinak se při vlastní doméně (2b) nebo nastavení jen doma (2c) vaše zařízení k serveru nedostanou.

::: warning Vaše poznámky jsou uložené uvnitř Docker Desktopu
Odinstalováním Docker Desktopu se smaže všechno, co je v něm uložené, včetně každé poznámky na serveru.
Než ho odinstalujete nebo použijete tlačítka v části Troubleshoot, kterou otevřete z ikony velryby v řádku nabídek nebo z ikony brouka nahoře v okně Docker Desktopu, vytvořte [zálohu](#4-zalohovani-obnova-a-aktualizace).
:::

## 2. Vyberte, jak se k serveru dostanou vaše zařízení

Tři způsoby z [části 3 návodu k nastavení](setup.md#3-vyberte-jak-se-k-serveru-dostanou-vase-zarizeni) fungují i na Macu; který vám vyhovuje, si přečtěte tam.
Pokud si nejste jistí, zvolte Tailscale.
Níže je pro každý způsob popsáno, co je na Macu jinak.
Poznamenejte si svá nastavení; zadáte je v [části 3](#3-spusteni).

### 2a. Tailscale (doporučeno)

Postupujte podle [3a v návodu k nastavení](setup.md#3a-tailscale-doporuceno); jeho kroky i nastavení jsou na Macu stejné.
YourNotes si přináší vlastní Tailscale, takže Mac kvůli serveru žádný Tailscale nepotřebuje.
Vaše telefony a notebooky ho ale potřebují dál, a Mac také, pokud na něm YourNotes sami používáte.

### 2b. Vlastní doména

Postupujte podle [3b v návodu k nastavení](setup.md#3b-vlastni-domena).
Docker Desktop otevře porty 80 a 443 na Macu sám.
V routeru je přesměrujte na adresu Macu; nejdřív [ji zjistěte a zajistěte, aby se neměnila](#zjisteni-adresy-macu).

### 2c. Jen doma

Postupujte podle [3c v návodu k nastavení](setup.md#3c-jen-doma-bez-internetu), ale adresu Macu zjistěte [postupem níže](#zjisteni-adresy-macu), ne příkazem `hostname -I`.
Každé zařízení pak jednou nastaví důvěru v certifikát serveru podle stránky [Důvěra v certifikát](trust-the-certificate.md); je tam krok i pro Macy.

### Zjištění adresy Macu

Budete ji potřebovat pro 2b a 2c.

1. Otevřete Nastavení systému, klikněte na Wi-Fi, pak na Podrobnosti (Details) vedle sítě, ke které je Mac připojený, a na TCP/IP.
   „IP adresa“ (IP address) ukazuje adresu Macu, například `192.168.1.50`.
   Se síťovým kabelem klikněte místo toho na Síť, pak na kabelové připojení, Podrobnosti a TCP/IP.
2. V routeru tuto adresu Macu vyhraďte, aby se nikdy nezměnila, jak vysvětluje [3c v návodu k nastavení](setup.md#3c-jen-doma-bez-internetu).
3. Na Wi-Fi zkontrolujte ve stejném okně Podrobnosti položku „Soukromá Wi-Fi adresa“ (Private Wi-Fi address): má ukazovat Neměnná (Fixed) nebo Vypnuto (Off), ne Střídání adres (Rotating).
   Při střídání adres se adresa mění každé dva týdny a router pak Macu přestane přidělovat jeho vyhrazenou adresu.

MacBook přenesený do jiné sítě tam dostane jinou adresu.
Vaše zařízení se k serveru dostanou, jen když je Mac zpátky doma ve vaší síti.

## 3. Spuštění

V Terminálu vytvořte pro YourNotes složku a stáhněte do ní jeho soubory:

```bash
mkdir yournotes
cd yournotes
curl -fsSLO https://raw.githubusercontent.com/soukupj00/your-notes-be/v0.1.0/compose.yml
curl -fsSLO https://raw.githubusercontent.com/soukupj00/your-notes-be/v0.1.0/compose.tailscale.yml
curl -fsSLO https://raw.githubusercontent.com/soukupj00/your-notes-be/v0.1.0/Caddyfile
curl -fsSLO https://raw.githubusercontent.com/soukupj00/your-notes-be/v0.1.0/.env.example
```

Ze vzorového souboru si vytvořte vlastní soubor s nastavením a otevřete ho v textovém editoru:

```bash
cp .env.example .env
nano .env
```

Na Macu příkaz `nano` otevře podobný editor jménem pico; klávesy níže jsou stejné.
Řádky `YOURNOTES_HOST` a `YOURNOTES_TLS` změňte na svá nastavení z [části 2](#2-vyberte-jak-se-k-serveru-dostanou-vase-zarizeni).
S Tailscale navíc najděte řádek `# COMPOSE_FILE=compose.yml:compose.tailscale.yml` a smažte `# ` na jeho začátku.
Všechno ostatní nechte, jak je.
Uložte klávesami `Control+O` a `Return`, pak editor zavřete klávesami `Control+X`.

Spusťte YourNotes:

```bash
docker compose up -d
```

První spuštění stáhne server a jeho pomocné programy; trvá to minutu nebo dvě.

S Tailscale teď server jednou přihlaste do Tailscale:

```bash
docker compose exec tailscale tailscale up --hostname=yournotes
```

Příkaz vypíše „To authenticate, visit:“ a odkaz; otevřete ho a přihlaste se stejným účtem Tailscale jako na telefonu.
Příkaz počká, až to uděláte, a pak vypíše „Success.“.
Pak zkontrolujte server na stránce Machines a zvolte „Disable Key Expiry“, jak ukazuje část [Spuštění](setup.md#4-spusteni) v návodu k nastavení.

Od tohoto místa platí návod k nastavení beze změny.
Přečtěte si z logu odkaz pro první spuštění jako v části [Spuštění](setup.md#4-spusteni), pak pokračujte částmi [Vytvoření vlastníka](setup.md#5-vytvoreni-vlastnika), [Přidání dalších zařízení](setup.md#6-pridani-dalsich-zarizeni) a [Přidání člena domácnosti](setup.md#7-pridani-clena-domacnosti).

## 4. Zálohování, obnova a aktualizace

[Péče o server](look-after.md) platí i na Macu: její příkazy spouštějte v Terminálu, ve složce `yournotes`.
Dvě věci jsou jinak.

Napoprvé vytvořte složku `backups` bez části `sudo chown`:

<!-- CHECK: backups folder on Docker Desktop -->
```bash
mkdir -p backups
```

Docker Desktop dovolí serveru zapisovat do složek ve vaší domovské složce, takže zálohy skončí v `yournotes/backups`, jak je tam popsáno.

Pro zálohu každou noc přidejte do seznamu plánovače jiný řádek než ten z návodu.
Vložte příkaz do Terminálu, `/Users/you/yournotes` v něm nahraďte svou složkou (vypíše ji příkaz `pwd`) a stiskněte `Return`:

```bash
(crontab -l 2>/dev/null; echo '0 3 * * * cd /Users/you/yournotes && PATH="$HOME/.docker/bin:/usr/local/bin:$PATH" docker compose run -T --rm -v "$PWD/backups:/backups" yournotes node dist/cli.js backup /backups/$(date +\%F)') | crontab -
```

Pokud se macOS zeptá, jestli smí Terminál spravovat počítač, klikněte na OK.
Pro kontrolu spusťte `crontab -l`: měl by ten řádek vypsat jednou.

Plánovač sám Docker nenajde; část `PATH=` mu říká, kde Docker je.
Běží jen tehdy, když je Mac vzhůru, o což se postarala [část 1](#nenechte-mac-usnout).
Složku `yournotes` mějte přímo ve své domovské složce: macOS chrání složky Plocha, Dokumenty a Stažené soubory a plánovač do nich nemusí pustit.

Obnova a aktualizace fungují přesně tak, jak ukazuje návod.

## Když něco nefunguje na Macu

Většina problémů a jejich řešení je v části [Když něco nefunguje](look-after.md#kdyz-neco-nefunguje).
Dva jsou na Macu jiné.

**Příkaz hlásí „Cannot connect to the Docker daemon“.**
Docker Desktop neběží.
Otevřete Docker ze složky Aplikace, minutu počkejte a spusťte příkaz znovu.

**`docker compose up -d` hlásí „address already in use“.**
Port 80 nebo 443 už na Macu používá jiný program.
Který to je, zjistíte takto:

```bash
sudo lsof -nP -iTCP:80 -iTCP:443 -sTCP:LISTEN
```

Ten program ukončete, nebo YourNotes spusťte na jiném počítači.
