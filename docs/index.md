---
layout: home

hero:
  name: YourNotes Server
  text: Your notes, synced by a server you run at home
  tagline: YourNotes is a notes app for your phone and your computer. This server keeps the same notes on all of them, on a machine in your own home.
  image:
    src: /screenshots/mobile.png
    alt: YourNotes on a phone, showing a wall of Notes
  actions:
    - theme: brand
      text: Quick start
      link: /quick-start
    - theme: alt
      text: Full setup guide
      link: /setup
    - theme: alt
      text: The app
      link: https://soukupj00.github.io/your-notes-fe/

features:
  - title: Runs on one machine at home
    details: A Raspberry Pi, an old laptop or a home storage box with a 64-bit Linux system is enough. Docker runs the server in a sealed box.
  - title: Keeps your Devices in step
    details: A Device is a phone, tablet or computer with the app signed in. Change a Note on one and it shows up on the others a few seconds later, and each keeps working offline.
  - title: Your Notes stay with you
    details: They are kept on your machine and your Devices, not on a company's computers. One command copies everything into a folder you can keep on a USB stick.
---

<div class="screenshots">

![The notes on a laptop: a shopping checklist, a photo, a drawing and a pinned Note in colour](/screenshots/notes-grid-light.png){.light-only}
![The notes on a laptop in the dark theme](/screenshots/notes-grid-dark.png){.dark-only}

</div>

This site is the guide for setting the server up and looking after it.
The app itself has [its own site](https://soukupj00.github.io/your-notes-fe/), with what it can do, how to get it and [how it works](https://soukupj00.github.io/your-notes-fe/how-it-works).
You can also try the app in your browser at [your-notes-fe.vercel.app](https://your-notes-fe.vercel.app/): it works fully on one Device, and this server is what adds sync between Devices.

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
