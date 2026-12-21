# Rychlý start s Tailscale

Nejkratší cesta k vlastnímu serveru YourNotes, zhruba za 20 až 30 minut.
Používá Tailscale, bezplatnou soukromou síť mezi vašimi vlastními zařízeními, takže se na routeru nic nemění.
[Celý návod](setup.md) vysvětluje každý krok i další dva způsoby: vlastní doménu, nebo nastavení jen doma.

Potřebujete počítač, který zůstává zapnutý a běží na něm 64bitový Linux, například Raspberry Pi s 64bitovým Raspberry Pi OS.
Na Macu postupujte místo toho podle stránky [Nastavení na Macu](setup-mac.md).
Příkazy píšete do jeho terminálu, tedy okna pro zadávání příkazů, a to přímo na počítači, nebo přes SSH z jiného počítače.
`sudo` spustí jeden příkaz jako správce počítače a zeptá se na vaše heslo.

1. **Nainstalujte Docker**, který spouští server v uzavřené krabičce, a povolte ho svému účtu:

   ```bash
   curl -fsSL https://get.docker.com -o get-docker.sh
   sudo sh get-docker.sh
   sudo usermod -aG docker $USER
   ```

   Pak se odhlaste a znovu přihlaste, nebo se znovu připojte přes SSH.
2. **Nainstalujte Tailscale na telefon** (<https://tailscale.com/download>), přihlaste se nebo si vytvořte účet Tailscale a aplikaci zapněte.
   Počítač žádný vlastní Tailscale nepotřebuje: server si ho přinese s sebou.
3. **Zapněte MagicDNS a HTTPS Certificates** na <https://login.tailscale.com/admin/dns>.
   MagicDNS dá každému počítači jméno; certifikát je to, co adresu zabezpečí.
   Tailscale upozorní, že se jméno serveru zapíše do veřejného seznamu certifikátů: jméno se stane veřejným, ale počítač se tím z internetu dostupným nestane.
   Na stejné stránce si poznamenejte název svého tailnetu, například `tail1234.ts.net`: adresa vašeho serveru bude `yournotes.tail1234.ts.net`.
4. **Stáhněte soubory** do nové složky:

   ```bash
   mkdir yournotes
   cd yournotes
   curl -fsSLO https://raw.githubusercontent.com/soukupj00/your-notes-be/v0.1.1/compose.yml
   curl -fsSLO https://raw.githubusercontent.com/soukupj00/your-notes-be/v0.1.1/compose.tailscale.yml
   curl -fsSLO https://raw.githubusercontent.com/soukupj00/your-notes-be/v0.1.1/Caddyfile
   curl -fsSLO https://raw.githubusercontent.com/soukupj00/your-notes-be/v0.1.1/.env.example
   cp .env.example .env
   nano .env
   ```

5. **Zadejte svá nastavení** v editoru, který se otevřel.
   Změňte `YOURNOTES_HOST=localhost` na `yournotes.` následované názvem svého tailnetu; `YOURNOTES_TLS=auto` ponechte.
   Smažte `# ` na začátku řádku `# COMPOSE_FILE=compose.yml:compose.tailscale.yml`:

   ```bash
   YOURNOTES_HOST=yournotes.tail1234.ts.net
   YOURNOTES_TLS=auto
   COMPOSE_FILE=compose.yml:compose.tailscale.yml
   ```

   Uložte klávesami `Ctrl+O` a `Enter`, pak editor zavřete klávesami `Ctrl+X`.
6. **Spusťte server**:

   ```bash
   docker compose up -d
   ```

   První spuštění stáhne server a trvá minutu nebo dvě.
7. **Přihlaste server do Tailscale**, jen jednou:

   ```bash
   docker compose exec tailscale tailscale up --hostname=yournotes
   ```

   Příkaz vypíše „To authenticate, visit:“ a odkaz; otevřete ho na telefonu nebo notebooku a přihlaste se stejným účtem Tailscale jako na telefonu.
   Příkaz počká, až to uděláte, a pak vypíše „Success.“; pokud jste terminál zavřeli dřív, spusťte ho ještě jednou a vypíše odkaz znovu.
8. **Zkontrolujte server v Tailscale**: na <https://login.tailscale.com/admin/machines> je teď uvedený `yournotes`.
   Pokud se místo toho jmenuje `yournotes-1`, je tam pořád uvedený starší `yournotes`: ten starý odeberte a nový přejmenujte, jak ukazuje [část 4 návodu](setup.md#4-spusteni).
   Pak otevřete nabídku na konci řádku serveru a zvolte „Disable Key Expiry“, jinak Tailscale server po 180 dnech odhlásí.
9. **Přečtěte si odkaz pro první spuštění**:

   ```bash
   docker compose logs --tail 40 yournotes
   ```

   Hledejte řádek „No Owner yet“: pod ním je odkaz s adresou vašeho serveru a QR kód.
   Pokud tam odkaz ještě není, počkejte pár sekund a spusťte příkaz znovu.

   ::: warning S odkazem zacházejte jako s klíčem
   Kdo ho otevře jako první, stane se vlastníkem vašeho serveru; hned ho sami použijte.
   :::

10. **Vytvořte vlastníka**: naskenujte QR kód telefonem se zapnutým Tailscale.
    Na stránce „Vytvořit vlastníka“ si zvolte uživatelské jméno a heslo o délce alespoň 8 znaků a heslo si zapište.
    Pak nainstalujte aplikaci: Nastavení v YourNotes ukazuje „Nainstalovat YourNotes“ s tlačítkem „Nainstalovat“, nebo postup pro vaše zařízení.
    Na iPhonu je to tlačítko Sdílet a potom „Přidat na plochu“.
11. **Přidejte další zařízení**: na každé nainstalujte Tailscale a zapněte ho.
    Na telefonu otevřete Nastavení, klepněte nahoře na svůj účet a v části „Zařízení“ klepněte na „Přidat zařízení“.
    Naskenujte QR kód novým zařízením, nebo klepněte na „Kopírovat odkaz“ a otevřete ho na notebooku, pak klepněte na „Přihlásit se“.

Hotovo: napište poznámku na jednom zařízení a za pár sekund se objeví na druhém.
Dále si nastavte zálohu každou noc podle části [Zálohování](look-after.md#zalohovani), počínaje jednorázovým krokem se složkou.
Pokud něco nefunguje, podívejte se do části [Když něco nefunguje](look-after.md#kdyz-neco-nefunguje).
Aplikace v angličtině používá jiné popisky; [anglický návod](../quick-start.md) se jimi řídí.
