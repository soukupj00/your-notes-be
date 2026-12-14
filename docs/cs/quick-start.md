# Rychlý start s Tailscale

Nejkratší cesta k vlastnímu serveru YourNotes, zhruba za 20 až 30 minut.
Používá Tailscale, bezplatnou soukromou síť mezi vašimi vlastními zařízeními, takže se na routeru nic nemění.
[Celý návod](setup.md) vysvětluje každý krok i další dva způsoby: vlastní doménu, nebo nastavení jen doma.

Potřebujete počítač, který zůstává zapnutý a běží na něm 64bitový Linux, například Raspberry Pi s 64bitovým Raspberry Pi OS.
Příkazy píšete do jeho terminálu, tedy okna pro zadávání příkazů, a to přímo na počítači, nebo přes SSH z jiného počítače.
`sudo` spustí jeden příkaz jako správce počítače a zeptá se na vaše heslo.

1. **Nainstalujte Docker**, který spouští server v uzavřené krabičce, a povolte ho svému účtu:

   ```bash
   curl -fsSL https://get.docker.com -o get-docker.sh
   sudo sh get-docker.sh
   sudo usermod -aG docker $USER
   ```

   Pak se odhlaste a znovu přihlaste, nebo se znovu připojte přes SSH.
2. **Nainstalujte Tailscale na počítač** a přihlaste ho:

   ```bash
   curl -fsSL https://tailscale.com/install.sh | sh
   sudo tailscale up
   ```

   Otevřete odkaz, který vypíše druhý příkaz, a přihlaste se.
   Nainstalujte Tailscale i na telefon (<https://tailscale.com/download>), přihlaste se stejným účtem a zapněte ho.
3. **Zapněte MagicDNS a HTTPS Certificates** na <https://login.tailscale.com/admin/dns>.
   MagicDNS dá každému počítači jméno; certifikát je to, co adresu zabezpečí.
   Tailscale upozorní, že se jméno počítače zapíše do veřejného seznamu certifikátů: jméno se stane veřejným, ale počítač se tím z internetu dostupným nestane.
   Na <https://login.tailscale.com/admin/machines> klikněte na počítač a poznamenejte si jeho celé jméno, například `homebox.tail1234.ts.net`.
4. **Stáhněte soubory** do nové složky:

   ```bash
   mkdir yournotes
   cd yournotes
   curl -fsSLO https://raw.githubusercontent.com/soukupj00/your-notes-be/v0.1.0/compose.yml
   curl -fsSLO https://raw.githubusercontent.com/soukupj00/your-notes-be/v0.1.0/compose.tailscale.yml
   curl -fsSLO https://raw.githubusercontent.com/soukupj00/your-notes-be/v0.1.0/Caddyfile
   curl -fsSLO https://raw.githubusercontent.com/soukupj00/your-notes-be/v0.1.0/.env.example
   cp .env.example .env
   nano .env
   ```

5. **Zadejte svá nastavení** v editoru, který se otevřel.
   Změňte `YOURNOTES_HOST=localhost` na celé jméno svého počítače, ponechte `YOURNOTES_TLS=auto` a smažte `# ` na začátku řádku `# COMPOSE_FILE=compose.yml:compose.tailscale.yml`:

   ```bash
   YOURNOTES_HOST=homebox.tail1234.ts.net
   YOURNOTES_TLS=auto
   COMPOSE_FILE=compose.yml:compose.tailscale.yml
   ```

   Uložte klávesami `Ctrl+O` a `Enter`, pak editor zavřete klávesami `Ctrl+X`.
6. **Spusťte server**:

   ```bash
   docker compose up -d
   ```

   První spuštění stáhne server a trvá minutu nebo dvě.
   Po jeho dokončení počkejte pár sekund a pak si přečtěte odkaz pro první spuštění:

   ```bash
   docker compose logs --tail 40 yournotes
   ```

   Blízko konce uvidíte „No Owner yet“, odkaz se jménem vašeho počítače a QR kód.
   Pokud tam odkaz ještě není, počkejte pár sekund a spusťte příkaz znovu.

   ::: warning S odkazem zacházejte jako s klíčem
   Kdo ho otevře jako první, stane se vlastníkem vašeho serveru; hned ho sami použijte.
   :::

7. **Vytvořte vlastníka**: naskenujte QR kód telefonem se zapnutým Tailscale.
   Na stránce „Vytvořit vlastníka“ si zvolte uživatelské jméno a heslo o délce alespoň 8 znaků a heslo si zapište.
   Pak nainstalujte aplikaci: Nastavení v YourNotes ukazuje „Nainstalovat YourNotes“ s tlačítkem „Nainstalovat“, nebo postup pro vaše zařízení.
   Na iPhonu je to tlačítko Sdílet a potom „Přidat na plochu“.
8. **Přidejte další zařízení**: na každé nainstalujte Tailscale a zapněte ho.
   Na telefonu otevřete Nastavení, klepněte nahoře na svůj účet a v části „Zařízení“ klepněte na „Přidat zařízení“.
   Naskenujte QR kód novým zařízením, nebo klepněte na „Kopírovat odkaz“ a otevřete ho na notebooku, pak klepněte na „Přihlásit se“.

Hotovo: napište poznámku na jednom zařízení a za pár sekund se objeví na druhém.
Dále si nastavte zálohu každou noc podle části [Zálohování](look-after.md#zalohovani), počínaje jednorázovým krokem se složkou.
Pokud něco nefunguje, podívejte se do části [Když něco nefunguje](look-after.md#kdyz-neco-nefunguje).
Aplikace v angličtině používá jiné popisky; [anglický návod](../quick-start.md) se jimi řídí.
