---
layout: home

hero:
  name: Server YourNotes
  text: Vaše poznámky synchronizuje server, který si provozujete doma
  tagline: YourNotes je aplikace na poznámky pro telefon i počítač. Tento server udržuje stejné poznámky na všech vašich zařízeních, a to na počítači přímo u vás doma.
  image:
    src: /screenshots/mobile.png
    alt: YourNotes na telefonu se stěnou poznámek
  actions:
    - theme: brand
      text: Rychlý start
      link: /cs/quick-start
    - theme: alt
      text: Celý návod k nastavení
      link: /cs/setup
    - theme: alt
      text: Aplikace
      link: https://soukupj00.github.io/your-notes-fe/cs/

features:
  - title: Běží na jednom počítači doma
    details: Stačí Raspberry Pi, starý notebook nebo domácí úložiště s 64bitovým systémem Linux. Docker spouští server v uzavřeném kontejneru.
  - title: Udržuje vaše zařízení v souladu
    details: Zařízení je telefon, tablet nebo počítač s přihlášenou aplikací. Upravte poznámku na jednom a za pár sekund se objeví na ostatních, přičemž každé z nich funguje i offline.
  - title: Vaše poznámky zůstávají u vás
    details: Jsou uložené na vašem počítači a vašich zařízeních, ne na počítačích nějaké firmy. Jeden příkaz zkopíruje vše do složky, kterou si můžete uložit na USB flash disk.
---

<div class="screenshots">

![Poznámky na notebooku: nákupní seznam úkolů, fotka, kresba a připnutá barevná poznámka](/screenshots/notes-grid-light.png){.light-only}
![Poznámky na notebooku v tmavém motivu](/screenshots/notes-grid-dark.png){.dark-only}

</div>

Tento web je návod, jak server nastavit a jak se o něj starat.
Samotná aplikace má [vlastní web](https://soukupj00.github.io/your-notes-fe/cs/), kde se dozvíte, co umí, jak ji získat a [jak funguje](https://soukupj00.github.io/your-notes-fe/cs/how-it-works).
Aplikaci si můžete vyzkoušet i v prohlížeči na [your-notes-fe.vercel.app](https://your-notes-fe.vercel.app/): na jednom zařízení funguje naplno a synchronizaci mezi zařízeními přidává právě tento server.

<style>
.screenshots {
  margin-top: 48px;
}
.screenshots p {
  display: flex;
  gap: 24px;
  align-items: flex-end;
}
.screenshots img {
  min-width: 0;
  border-radius: 8px;
  box-shadow: var(--vp-shadow-3);
}
.screenshots .light-only,
.screenshots .dark-only {
  flex: 4;
}
.dark .screenshots .light-only,
html:not(.dark) .screenshots .dark-only {
  display: none;
}
</style>
