# Důvěra v certifikát

Tato stránka je pouze pro nastavení jen doma, [způsob 3c v návodu k nastavení](setup.md#3c-jen-doma-bez-internetu).
Pokud používáte Tailscale nebo vlastní doménu, přeskočte ji.

Certifikát je doklad serveru o tom, kdo je, a prohlížeč ho zkontroluje dřív, než adresu označí za zabezpečenou.
Při nastavení jen doma si server vytvoří vlastní certifikát, který zatím žádný prohlížeč nezná.
Každému zařízení je proto potřeba jednou říct, že mu má důvěřovat, ještě než na něm YourNotes otevřete.
Platí to i pro počítač, na kterém server běží, pokud na něm YourNotes otevíráte v prohlížeči: certifikát vzniká uvnitř uzavřené krabičky serveru a prohlížeče na tom počítači ho také neznají.
Jinak prohlížeč ukáže varování, že připojení není soukromé, a aplikace nebude fungovat offline.

## Zkopírujte certifikát

Ve složce `yournotes` na počítači zkopírujte certifikát ze serveru:

```bash
docker compose cp caddy:/data/caddy/pki/authorities/local/root.crt ./yournotes-root.crt
```

Soubor `yournotes-root.crt` pošlete na každé zařízení, například e-mailem sami sobě.

## Nastavte důvěru na každém zařízení

- **iPhone nebo iPad**: otevřete soubor v Safari nebo v Mailu a povolte stažení.
  Jděte do Nastavení, Obecné, Správa VPN a zařízení, klepněte na profil, jehož název začíná „Caddy Local Authority“, a klepněte na Instalovat.
  Pak jděte do Nastavení, Obecné, Informace, Nastavení důvěryhodnosti certifikátů a certifikát tam zapněte.
  Potřeba jsou obě části; na tu druhou se snadno zapomene.
- **Android**: jděte do Nastavení, Zabezpečení, Šifrování a pověření, Instalovat certifikát, Certifikát CA a vyberte soubor.
  Názvy nabídek se u různých výrobců telefonů trochu liší; v Nastavení vyhledejte „certifikát“.
- **Windows**: dvakrát klikněte na soubor, klikněte na Nainstalovat certifikát, zvolte Místní počítač, pak „Všechny certifikáty umístit v následujícím úložišti“, Procházet, Důvěryhodné kořenové certifikační autority.
- **Mac**: dvojklikem soubor přidáte do Klíčenky, tam na certifikát dvakrát klikněte, otevřete Důvěra a u „Při použití tohoto certifikátu“ nastavte Vždy důvěřovat.
- **Firefox na jakémkoli počítači** má vlastní seznam: otevřete Nastavení, vyhledejte „certifikáty“, klikněte na Zobrazit certifikáty, otevřete Autority, klikněte na Importovat, vyberte soubor a zaškrtněte „Důvěřovat této certifikační autoritě při identifikaci webových serverů“.

Potom prohlížeč zavřete a znovu otevřete.
Jestli to zabralo, ověříte tak, že otevřete `https://` a za tím vaši adresu, například `https://192.168.1.50`: stránka by se měla otevřít bez varování.
Pak se vraťte k části [Vytvoření vlastníka](setup.md#5-vytvoreni-vlastnika), nebo u dalšího zařízení k části [Přidání dalších zařízení](setup.md#6-pridani-dalsich-zarizeni).
