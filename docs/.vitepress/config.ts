import { defineConfig } from 'vitepress';
import { withMermaid } from 'vitepress-plugin-mermaid';
import {
  czechFooter,
  czechRedirect,
  czechSearch,
  czechThemeConfig,
  keepCzechPrepositionsAttached,
} from './czech';

const repo = 'https://github.com/soukupj00/your-notes-be';
const base = '/your-notes-be/';

// VitePress's own slugify without the "_" it puts before a leading digit, so a numbered heading
// keeps the anchor GitHub gives it and setup.md#4-start-it works in both places.
const slugify = (text: string) =>
  text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[\s~`!@#$%^&*()\-_+=[\]{}|\\;:"'“”‘’<>,.?/]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();

const forDevelopers = [
  {
    text: 'For developers',
    link: '/developers/',
    items: [
      { text: 'The API', link: '/developers/api' },
      { text: 'Local setup', link: '/developers/local-setup' },
    ],
  },
  {
    text: 'Architecture',
    link: '/architecture/',
    items: [
      { text: 'Structure', link: '/architecture/structure' },
      { text: 'Adding a Store', link: '/architecture/adding-a-store' },
      { text: 'Sync', link: '/architecture/sync' },
      { text: 'Transactions and locks', link: '/architecture/transactions' },
      { text: 'Blobs', link: '/architecture/blobs' },
      { text: 'HTTP', link: '/architecture/http' },
      { text: 'Auth and security', link: '/architecture/auth-and-security' },
      { text: 'Testing', link: '/architecture/testing' },
    ],
  },
  {
    text: 'Decisions',
    link: '/adr/',
    items: [
      {
        text: '0001 The Owner is created by a printed Pairing Link',
        link: '/adr/0001-the-owner-is-created-by-a-printed-pairing-link',
      },
      {
        text: '0002 The change feed is read from the rows, not from a log',
        link: '/adr/0002-the-change-feed-is-read-from-the-rows-not-from-a-log',
      },
      {
        text: '0003 Attachment metadata is a column on the Note',
        link: '/adr/0003-attachment-metadata-is-a-column-on-the-note',
      },
      {
        text: '0004 The backend image takes the PWA from the frontend image',
        link: '/adr/0004-the-backend-image-takes-the-pwa-from-the-frontend-image',
      },
      {
        text: '0005 Share Link tokens are stored in clear',
        link: '/adr/0005-share-link-tokens-are-stored-in-clear',
      },
      {
        text: '0006 Records and bytes sit behind two async interfaces',
        link: '/adr/0006-records-and-bytes-sit-behind-two-async-interfaces',
      },
      {
        text: '0007 A feature is a module of routes, a service and presenters',
        link: '/adr/0007-a-feature-is-a-module-of-routes-a-service-and-presenters',
      },
    ],
  },
];

const forDevelopersCzech = [
  {
    text: 'Pro vývojáře',
    link: '/cs/developers/',
    items: [
      { text: 'API', link: '/cs/developers/api' },
      { text: 'Lokální nastavení', link: '/cs/developers/local-setup' },
    ],
  },
  {
    text: 'Architektura',
    link: '/cs/architecture/',
    items: [
      { text: 'Struktura', link: '/cs/architecture/structure' },
      { text: 'Přidání Store', link: '/cs/architecture/adding-a-store' },
      { text: 'Synchronizace', link: '/cs/architecture/sync' },
      { text: 'Transakce a zámky', link: '/cs/architecture/transactions' },
      { text: 'Bloby', link: '/cs/architecture/blobs' },
      { text: 'HTTP', link: '/cs/architecture/http' },
      { text: 'Přihlášení a zabezpečení', link: '/cs/architecture/auth-and-security' },
      { text: 'Testování', link: '/cs/architecture/testing' },
    ],
  },
  {
    text: 'Rozhodnutí',
    link: '/cs/adr/',
    items: [
      {
        text: '0001 Vlastníka vytvoří vypsaný párovací odkaz',
        link: '/cs/adr/0001-the-owner-is-created-by-a-printed-pairing-link',
      },
      {
        text: '0002 Proud změn se čte z řádků, ne z logu',
        link: '/cs/adr/0002-the-change-feed-is-read-from-the-rows-not-from-a-log',
      },
      {
        text: '0003 Metadata příloh jsou sloupec poznámky',
        link: '/cs/adr/0003-attachment-metadata-is-a-column-on-the-note',
      },
      {
        text: '0004 Backendový image přebírá PWA z frontendového image',
        link: '/cs/adr/0004-the-backend-image-takes-the-pwa-from-the-frontend-image',
      },
      {
        text: '0005 Tokeny odkazů pro sdílení se ukládají v čitelné podobě',
        link: '/cs/adr/0005-share-link-tokens-are-stored-in-clear',
      },
      {
        text: '0006 Záznamy a bajty stojí za dvěma asynchronními rozhraními',
        link: '/cs/adr/0006-records-and-bytes-sit-behind-two-async-interfaces',
      },
      {
        text: '0007 Funkce je modul z rout, služby a presenterů',
        link: '/cs/adr/0007-a-feature-is-a-module-of-routes-a-service-and-presenters',
      },
    ],
  },
];

const config = withMermaid(
  defineConfig({
    title: 'YourNotes Server',
    description: 'Your notes, synced by a server you run at home.',
    base,
    srcExclude: ['superpowers/**'],
    // GitHub shows a folder's README.md; the site serves the same file as the section's index.
    rewrites: {
      'architecture/README.md': 'architecture/index.md',
      'cs/architecture/README.md': 'cs/architecture/index.md',
    },
    markdown: { anchor: { slugify }, config: keepCzechPrepositionsAttached },
    // A label is sized for Mermaid's line height; VitePress's 28px for every paragraph clips it.
    // Diagrams keep their natural size and scroll sideways, so a phone never shrinks their text.
    mermaid: {
      themeCSS: 'p { line-height: 1.5; }',
      flowchart: { useMaxWidth: false },
      sequence: { useMaxWidth: false },
    },
    head: [
      ['link', { rel: 'icon', type: 'image/png', href: `${base}note-128.png` }],
      ['style', {}, '.vp-doc .mermaid { overflow-x: auto; }'],
      ['script', {}, czechRedirect(base)],
    ],
    locales: {
      root: { label: 'English', lang: 'en' },
      cs: {
        label: 'Čeština',
        lang: 'cs',
        title: 'Server YourNotes',
        description: 'Vaše poznámky synchronizuje server, který si provozujete doma.',
        themeConfig: {
          ...czechThemeConfig,
          nav: [
            { text: 'Úvod', link: '/cs/' },
            { text: 'Rychlý start', link: '/cs/quick-start' },
            {
              text: 'Nastavení',
              link: '/cs/setup',
              activeMatch: '^/cs/(setup|trust-the-certificate|look-after|who-can-see-what)',
            },
            { text: 'Aplikace', link: 'https://soukupj00.github.io/your-notes-fe/cs/' },
            {
              text: 'Pro vývojáře',
              link: '/cs/developers/',
              activeMatch: '^/cs/(developers|architecture|adr)/',
            },
          ],
          socialLinks: [{ icon: 'github', link: repo, ariaLabel: 'Server na GitHubu' }],
          sidebar: {
            '/cs/developers/': forDevelopersCzech,
            '/cs/architecture/': forDevelopersCzech,
            '/cs/adr/': forDevelopersCzech,
            '/cs/': [
              {
                text: 'Pro všechny',
                items: [
                  { text: 'Rychlý start', link: '/cs/quick-start' },
                  { text: 'Nastavení serveru doma', link: '/cs/setup' },
                  { text: 'Nastavení na Macu', link: '/cs/setup-mac' },
                  { text: 'Důvěra v certifikát', link: '/cs/trust-the-certificate' },
                  { text: 'Péče o server', link: '/cs/look-after' },
                  { text: 'Kdo co vidí', link: '/cs/who-can-see-what' },
                  { text: 'PostgreSQL nebo S3 bucket', link: '/cs/setup-backends' },
                ],
              },
            ],
          },
          footer: czechFooter(repo),
        },
      },
    },
    themeConfig: {
      nav: [
        { text: 'Home', link: '/' },
        { text: 'Quick start', link: '/quick-start' },
        {
          text: 'Set it up',
          link: '/setup',
          activeMatch: '^/(setup|trust-the-certificate|look-after|who-can-see-what)',
        },
        { text: 'The app', link: 'https://soukupj00.github.io/your-notes-fe/' },
        {
          text: 'For developers',
          link: '/developers/',
          activeMatch: '^/(developers|architecture|adr)/',
        },
      ],
      socialLinks: [{ icon: 'github', link: repo, ariaLabel: 'The server on GitHub' }],
      sidebar: {
        '/developers/': forDevelopers,
        '/architecture/': forDevelopers,
        '/adr/': forDevelopers,
        '/': [
          {
            text: 'For everyone',
            items: [
              { text: 'Quick start', link: '/quick-start' },
              { text: 'Set it up at home', link: '/setup' },
              { text: 'Set it up on a Mac', link: '/setup-mac' },
              { text: 'Trust the certificate', link: '/trust-the-certificate' },
              { text: 'Look after your server', link: '/look-after' },
              { text: 'Who can see what', link: '/who-can-see-what' },
              { text: 'PostgreSQL or an S3 bucket', link: '/setup-backends' },
            ],
          },
        ],
      },
      outline: [2, 3],
      search: { provider: 'local', options: { locales: { cs: czechSearch } } },
      footer: {
        message: `Released under the <a href="${repo}/blob/main/LICENSE">MIT License</a>.`,
        copyright:
          '<img src="https://fit.cvut.cz/static/images/fit-cvut-logo-en.svg" alt="FIT CTU logo" style="height: 56px; margin: 8px auto">Developed with the support of the <a href="https://fit.cvut.cz/en">Faculty of Information Technology, Czech Technical University in Prague</a>.',
      },
    },
  })
);

// pnpm does not hoist mermaid's own dependencies, so the plugin's list of them fails to resolve
// and the dev server serves dayjs unconverted; pre-bundling mermaid itself converts them all.
config.vite!.optimizeDeps!.include = ['mermaid'];

export default config;
