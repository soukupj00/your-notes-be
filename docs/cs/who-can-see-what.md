# Kdo co vidí

Vaše poznámky jsou uložené na vašem počítači a na vašich vlastních zařízeních, ne na počítačích nějaké firmy.
Tato stránka na rovinu říká, kdo další se k serveru dostane a kdo může číst, co na něm je.

## Kdo se k serveru dostane

Záleží na způsobu, který jste zvolili v [návodu k nastavení](setup.md#3-vyberte-jak-se-k-serveru-dostanou-vase-zarizeni).

| Jak jste server nastavili | Kdo se k serveru dostane |
|---|---|
| 3a. Tailscale | Zařízení přihlášená k vašemu účtu Tailscale a kdokoli, komu počítač v Tailscale nasdílíte |
| 3b. Vlastní doména | Kdokoli na internetu |
| 3c. Jen doma | Kdokoli ve vaší domácí síti |

S Tailscale počítač odpovídá i ve vaší domácí síti, takže se k serveru může dostat i někdo, kdo v ní je a ví jak.

Dostat se k serveru ale neznamená číst vaše poznámky: každý k tomu stále potřebuje účet, nebo odkaz pro sdílení.

## Kdo může číst vaše poznámky

- Vy, na svých přihlášených zařízeních.
- Ten, kdo server provozuje.
  Může číst databázi a s ní každou poznámku každého účtu na serveru.
  V domácnosti jste to obvykle vy; podle toho volte, kdo ho bude provozovat.
  Poznámky nejsou šifrované end-to-end: server je ukládá tak, jak jsou.
- Kdokoli, kdo má odkaz pro sdílení na některou z vašich poznámek a dostane se k serveru.
  Odkaz pro sdílení je odkaz jen pro čtení na jednu poznámku, který vytvoříte tlačítkem „Sdílet“; otevře se každému, kdo ho má, ať je přihlášený, nebo ne.
  S Tailscale nebo doma jsou to jen lidé, kteří se k serveru dostanou podle tabulky výše; s vlastní doménou celý internet.
  „Přestat sdílet“ odkaz vypne.

Poznámky člena domácnosti jsou v aplikaci oddělené od vašich: nikdo z vás nevidí poznámky toho druhého.
Před tím, kdo server provozuje, oddělené nejsou.

## Kopie jinde

- Záloha serveru je úplná kopie všeho, včetně odkazů pro sdílení; chraňte zálohy stejně pečlivě jako samotný počítač.
- Pokud ukládáte přílohy (fotky, nahrávky a soubory přidané k poznámkám) do S3 bucketu ([část 1 stránky o úložištích](setup-backends.md#1-prilohy-v-s3-bucketu)), má je i poskytovatel úložiště a může je číst.
- Pokud ukládáte záznamy na server PostgreSQL, který provozuje někdo jiný ([část 2 stránky o úložištích](setup-backends.md#2-zaznamy-v-postgresql)), může vaše poznámky číst i on.
