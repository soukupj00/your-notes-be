# Nastavení serveru doma

Tento návod vás provede od úplného začátku až k poznámkám, které se synchronizují mezi telefonem a notebookem.
Nemusíte být programátor.
Pokud vám vyhovuje Tailscale, [rychlý start](quick-start.md) je tentýž postup na jedné stránce.

Každý příkaz opište přesně tak, jak je napsaný.
Řádky začínající `#` uvnitř rámečku s příkazy jsou vysvětlivky, ne příkazy.
Kroky používají české popisky aplikace; [anglický návod](../setup.md) používá anglické.

## 1. Co nastavujete

Na jednom počítači u vás doma poběží server YourNotes.
Telefony a notebooky ho otevřou ve webovém prohlížeči a nainstalují si ho jako aplikaci.
Zařízení je kterýkoli z těchto telefonů, tabletů nebo počítačů, přihlášený k vašemu účtu.
Vaše poznámky jsou uložené na tomto jednom počítači a každé zařízení si drží jejich kopii, která funguje i offline.
Nic se neposílá na cizí počítače.
Jste vlastník: máte první účet a jako jediný můžete zvát další lidi.

## 2. Než začnete

Budete potřebovat:

- Počítač, který zůstává zapnutý: Raspberry Pi, starý notebook, domácí server nebo NAS (úložiště pro domácí síť).
  Potřebuje 64bitový systém Linux.
  Na Raspberry Pi je to 64bitový Raspberry Pi OS.
- Volné porty 80 a 443 na tomto počítači.
  Jsou to dvě brány, kterými k počítači vede zabezpečená webová adresa.
  Některé NAS je používají pro vlastní stránku správy; takový NAS v tomto stavu YourNotes spustit nemůže.
- Na tomto počítači Docker.
  Docker spouští server v uzavřené krabičce, takže se nic jiného v počítači nezmění.
- 20 až 30 minut.

Příkazy budete psát do terminálu, tedy okna, do kterého se počítači zadávají příkazy.
Otevřít ho můžete přímo na tomto počítači, nebo přes SSH, které takové okno otevře z jiného počítače ve vaší síti.
Některé příkazy začínají `sudo`, které spustí jeden příkaz jako správce počítače; zeptá se přitom na vaše heslo.

Ověřte, že je počítač 64bitový:

```bash
getconf LONG_BIT
```

Měl by vypsat `64`.
Pokud vypíše `32`, nainstalujte nejdřív 64bitový systém.

Nainstalujte Docker skriptem přímo od Dockeru a pak svému účtu povolte používat ho bez `sudo`:

```bash
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER
```

Odhlaste se a znovu přihlaste, nebo zavřete spojení SSH a otevřete ho znovu, aby se poslední řádek projevil.
Další způsoby instalace ukazuje stránka Dockeru <https://docs.docker.com/engine/install/>.
Jestli je Docker připravený, ověříte tímto příkazem:

```bash
docker compose version
```

Měl by vypsat `Docker Compose version` a za tím číslo.
Compose je část Dockeru, která spouští server a jeho pomocné programy najednou.

## 3. Vyberte, jak se k serveru dostanou vaše zařízení

Prohlížeče dovolí aplikaci fungovat offline a používat mikrofon a fotoaparát jen tehdy, když je její adresa zabezpečená.
Zabezpečená adresa začíná `https://` a má certifikát, kterému prohlížeč důvěřuje: doklad serveru o tom, kdo je.
První volba je proto, jak vaše zařízení k takové zabezpečené adrese přijdou.
Vyberte si jeden ze tří způsobů níže a poznamenejte si jeho nastavení; zadáte je v [části 4](#4-spusteni).

| Způsob | Funguje i mimo domov | Další aplikace na každém zařízení | Změny v routeru | Certifikát k instalaci na každé zařízení |
|---|---|---|---|---|
| 3a. Tailscale (doporučeno) | Ano | Tailscale | Ne | Ne |
| 3b. Vlastní doména | Ano | Ne | Ano | Ne |
| 3c. Jen doma | Ne, jen na domácí Wi-Fi | Ne | Jedna drobná | Ano |

Pokud si nejste jistí, zvolte Tailscale.
„Jen doma“ zvolte, pokud nechcete instalovat nic navíc a YourNotes budete používat jen doma.

### 3a. Tailscale (doporučeno)

Tailscale je bezplatná soukromá síť mezi vašimi vlastními zařízeními.
Dá počítači jméno jako `homebox.tail1234.ts.net` se skutečným certifikátem, funguje i mimo domov a nevyžaduje žádné změny v routeru.

1. Nainstalujte Tailscale na počítač a přihlaste ho:

   ```bash
   curl -fsSL https://tailscale.com/install.sh | sh
   sudo tailscale up
   ```

   Druhý příkaz vypíše odkaz.
   Otevřete ho v prohlížeči na libovolném počítači nebo telefonu a přihlaste se, nebo si účet Tailscale vytvořte.
2. Nainstalujte Tailscale na každý telefon a notebook, na kterém budete YourNotes používat: <https://tailscale.com/download>.
   Všude se přihlaste stejným účtem.
   Na telefonu otevřete aplikaci Tailscale a zapněte ji; měla by ukazovat „Connected“.
   Nechte ji zapnutou vždy, když chcete, aby se poznámky synchronizovaly.
3. Otevřete stránku DNS v administraci Tailscale: <https://login.tailscale.com/admin/dns>.
   Zapněte **MagicDNS**, které každému z vašich počítačů dá místo čísla jméno.
   Potom zapněte **HTTPS Certificates**.
   Tailscale upozorní, že se jméno počítače zapíše do veřejného seznamu certifikátů.
   To platí pro každý certifikát: jméno se stane veřejným, ale počítač se tím z internetu dostupným nestane.
   Pokud jméno prozrazuje něco soukromého, nejdřív počítač přejmenujte na stránce Machines.
4. Otevřete stránku Machines: <https://login.tailscale.com/admin/machines>.
   Klikněte na svůj počítač; jeho celé jméno končí na `.ts.net`, například `homebox.tail1234.ts.net`.

Vaše nastavení, se jménem vašeho počítače místo toho z příkladu:

```bash
YOURNOTES_HOST=homebox.tail1234.ts.net
YOURNOTES_TLS=auto
COMPOSE_FILE=compose.yml:compose.tailscale.yml
```

Poslední řádek přidá `compose.tailscale.yml`, díky kterému si server může vyzvednout certifikát od Tailscale.

### 3b. Vlastní doména

Tuto možnost použijte, pokud vlastníte doménu, například `example.com`, a chcete mít YourNotes dostupné odkudkoli z internetu.
Router přitom musí pustit internet dovnitř, a proto to není doporučený způsob.

::: details Zobrazit postup pro vlastní doménu

1. U poskytovatele domény přidejte záznam `A` pro jméno jako `notes.example.com`.
   Záznam `A` říká internetu, na jakou adresu jméno ukazuje.
   Nasměrujte ho na veřejnou IP adresu vaší domácnosti, tedy adresu, kterou má vaše domácnost na internetu; zjistíte ji na <https://ifconfig.me>.
2. V routeru přesměrujte porty `80` a `443` na adresu počítače ve vaší domácí síti.
   Přesměrování portů (port forwarding) říká routeru, aby návštěvníky z internetu předal právě tomuto počítači.
   Kde se nastavuje, ukáže návod k routeru.

Vaše nastavení:

```bash
YOURNOTES_HOST=notes.example.com
YOURNOTES_TLS=auto
```

:::

### 3c. Jen doma, bez internetu

Tuto možnost použijte, pokud počítač nemá být nikdy dostupný zvenku vaší domácí sítě.
Zařízení se synchronizují, jen když jsou na stejné Wi-Fi jako počítač; mimo domov dál fungují offline a změny doženou, až budou zpátky.
Server si vytvoří vlastní certifikát a každému zařízení je potřeba jednou říct, že mu má důvěřovat.

::: details Zobrazit postup pro nastavení jen doma

1. Zjistěte adresu počítače ve vaší domácí síti:

   ```bash
   hostname -I
   ```

   Vypíše jednu nebo více adres oddělených mezerami, například `192.168.1.50 172.17.0.1`.
   Použijte tu, která začíná `192.168.` nebo `10.`.
   Adresy začínající `172.` (patří Dockeru) nebo `100.` (patří Tailscale) si nevšímejte.
2. V routeru tuto adresu počítači vyhraďte, aby se nikdy nezměnila.
   Routery tomu říkají „DHCP rezervace“ nebo „statické přidělení“ (static lease): router pak počítači přidělí vždy stejnou adresu.
   Kde se nastavuje, ukáže návod k routeru.
   Bez toho se adresa může po restartu změnit a zařízení server ztratí.

Vaše nastavení, s vaší vlastní adresou:

```bash
YOURNOTES_HOST=192.168.1.50
YOURNOTES_TLS=internal
```

:::

## 4. Spuštění

Vytvořte pro YourNotes složku a stáhněte do ní potřebné soubory:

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

Řádky `YOURNOTES_HOST` a `YOURNOTES_TLS` změňte na svá nastavení z [části 3](#3-vyberte-jak-se-k-serveru-dostanou-vase-zarizeni).
S Tailscale navíc najděte řádek `# COMPOSE_FILE=compose.yml:compose.tailscale.yml` a smažte `# ` na jeho začátku.
Všechno ostatní nechte, jak je.
Uložte klávesami `Ctrl+O` a `Enter`, pak editor zavřete klávesami `Ctrl+X`.

Spusťte YourNotes:

```bash
docker compose up -d
```

První spuštění stáhne server a Caddy, program, který stojí před ním a stará se o zabezpečenou adresu.
Trvá to minutu nebo dvě.
Po dokončení příkazu počkejte ještě pár sekund a pak si zobrazte nejnovější zprávy serveru:

```bash
docker compose logs --tail 40 yournotes
```

Blízko konce uvidíte „No Owner yet“, odkaz a velký čtvercový QR kód.
Odkaz vypadá jako `https://homebox.tail1234.ts.net/pair#…` s dlouhým kódem na konci.
Zkontrolujte, že je v něm adresa, kterou jste zvolili v části 3.
Pokud je v něm `localhost` nebo něco jiného, není v `.env` správně nastavené `YOURNOTES_HOST`: opravte ho a znovu spusťte `docker compose up -d`.

<!-- screenshot: the server log showing "No Owner yet", the Pairing Link and the QR code -->

::: warning S odkazem zacházejte jako s klíčem
Kdo tento odkaz otevře jako první, stane se vlastníkem vašeho serveru.
Nikomu ho neposílejte, nikde ho nezveřejňujte a hned ho sami použijte.
:::

Odkaz funguje jen jednou.
Každý restart vytvoří nový a starý přestane fungovat.
Dokud nevytvoříte vlastníka, nový odkaz kdykoli získáte těmito příkazy; před druhým z nich počkejte pár sekund:

```bash
docker compose restart yournotes
docker compose logs --tail 40 yournotes
```

Při nastavení jen doma (3c) musí každé zařízení začít důvěřovat certifikátu serveru, ještě než na něm YourNotes otevřete.
Postupujte podle stránky [Důvěra v certifikát](trust-the-certificate.md), a to hned pro zařízení, které použijete v části 5, a pro každé další zařízení před jeho přidáním.

## 5. Vytvoření vlastníka

Odkaz z části 4 je párovací odkaz: jednorázový odkaz, zobrazený i jako QR kód, který přihlásí zařízení.
Vyberte zařízení, na kterém chcete YourNotes používat jako první, například svůj telefon.

1. S Tailscale zkontrolujte, že je na něm aplikace Tailscale zapnutá.
   Při nastavení jen doma zkontrolujte, že je připojené k domácí Wi-Fi.
2. Naskenujte jeho fotoaparátem QR kód z části 4, nebo do jeho prohlížeče přesně opište odkaz, včetně všeho za `#`.
3. Otevře se stránka „Vytvořit vlastníka“.
   Zvolte si uživatelské jméno bez mezer a heslo o délce alespoň 8 znaků.
   Pole „Název zařízení“ už je vyplněné, například „Chrome (Android)“; pod tímto názvem se zařízení zobrazí v seznamu vašich zařízení a můžete ho změnit.
4. Klepněte na „Vytvořit vlastníka“.
   Teď jste vlastník a toto zařízení je přihlášené.

<!-- screenshot: the "Create the Owner" page on a phone -->

Heslo si zapište na bezpečné místo.
Nová zařízení se obvykle připojují naskenováním odkazu ze zařízení, které už je přihlášené, takže ho budete zadávat jen zřídka.
Když ale nezbude žádné přihlášené zařízení, které by odkaz ukázalo, například po ztrátě jediného telefonu, dostanete se dovnitř právě heslem.

Tento první odkaz je teď spotřebovaný.
Když ho otevřete na druhém zařízení, ukáže stránku „Přidat toto zařízení“ a po klepnutí na „Přihlásit se“ vás vyzve k vytvoření účtu.
Tam skončete: odkaz už to neumí a váš účet už existuje.
Všechna další zařízení přidejte podle [části 6](#6-pridani-dalsich-zarizeni).

Teď si YourNotes na tomto zařízení nainstalujte jako aplikaci.
V YourNotes otevřete Nastavení ikonou ozubeného kola nahoře: u „Nainstalovat YourNotes“ klepněte na „Nainstalovat“, nebo postupujte podle kroků, které se tam pro váš prohlížeč zobrazí.
Na iPhonu nebo iPadu je to tlačítko Sdílet a potom „Přidat na plochu“.

Instalujte ji vždy z adresy svého serveru, jak je popsáno výše.
Aplikace se synchronizuje se serverem, ze kterého byla otevřena, takže kopie nainstalovaná odjinud se k vašemu serveru nikdy nedostane.

## 6. Přidání dalších zařízení

Tento postup zopakujte pro každý telefon, tablet nebo notebook, který chcete synchronizovat.

1. Na zařízení, které už je přihlášené, otevřete Nastavení ikonou ozubeného kola nahoře.
   Klepněte nahoře v Nastavení na svůj účet a v části „Zařízení“ klepněte na „Přidat zařízení“.
   Zobrazí se nový párovací odkaz jako QR kód.
2. Na novém zařízení zkontrolujte, že se dostane k serveru: Tailscale je zapnutý, nebo je zařízení na domácí Wi-Fi.
   Při nastavení jen doma (3c) na něm nejdřív [nastavte důvěru v certifikát](trust-the-certificate.md).
3. Naskenujte QR kód fotoaparátem nového zařízení.
   Notebook nemá čím skenovat: klepněte místo toho na „Kopírovat odkaz“, pošlete odkaz do notebooku, například e-mailem sami sobě, a otevřete ho v prohlížeči notebooku.
4. Otevře se stránka „Přidat toto zařízení“ s už vyplněným názvem zařízení; klepněte na „Přihlásit se“.
   Zařízení se přihlásí k vašemu účtu bez hesla a začnou na něj přicházet vaše poznámky.
5. Nainstalujte YourNotes jako aplikaci, stejně jako v [části 5](#5-vytvoreni-vlastnika).

<!-- screenshot: Settings, Account, Devices with the "Add a Device" button -->
<!-- screenshot: the Pairing Link QR code shown by "Add a Device" -->
<!-- screenshot: the "Add this Device" page on the new phone -->

Odkaz lze použít jen jednou a platí deset minut.
Odkaz z „Přidat zařízení“ se nikdy neptá na uživatelské jméno ani heslo.
Pokud vás stránka vyzve k vytvoření účtu, odkaz vypršel nebo už byl použit: skončete a klepnutím na „Přidat zařízení“ si vyžádejte nový.

Jestli synchronizace funguje, ověříte tak, že na jednom zařízení napíšete poznámku a pár sekund počkáte: objeví se na druhém.

Každé zařízení se zobrazí v Nastavení na stránce vašeho účtu, v části „Zařízení“.
Když některé ztratíte, klepněte tam vedle něj na „Odebrat“; odhlásí se a nic jiného se nezmění.

## 7. Přidání člena domácnosti

1. Jako vlastník otevřete Nastavení, klepněte nahoře na svůj účet a v části „Členové“ klepněte na „Pozvat člena“.
   Zobrazí se QR kód.
2. Druhý člověk se ujistí, že se jeho telefon dostane k serveru, stejně jako v [části 6](#6-pridani-dalsich-zarizeni).
   S Tailscale to znamená, že mu počítač v Tailscale nasdílíte, nebo se přihlásí ke stejnému účtu Tailscale.
3. Naskenuje QR kód.
   Stránka nejdřív ukáže „Přidat toto zařízení“; klepne na „Přihlásit se“ a stránka se změní na „Připojit se“.
4. Zvolí si vlastní uživatelské jméno a heslo a klepne na „Vytvořit můj účet“.

Jeho poznámky jsou oddělené od vašich: nikdo z vás v aplikaci nevidí poznámky toho druhého.
Pozvánku lze použít jen jednou a platí deset minut.

## Dále

Váš server běží.

- [Péče o server](look-after.md): nastavte si zálohy hned, ještě než je budete potřebovat; dále jak server aktualizovat a co dělat, když něco nefunguje.
- [Kdo co vidí](who-can-see-what.md): kdo se k serveru dostane a kdo může číst vaše poznámky, pro každý způsob.
- [PostgreSQL nebo S3 bucket](setup-backends.md): jen pokud chcete mít záznamy nebo přílohy jinde než na počítači; téměř žádná domácnost to nepotřebuje.
