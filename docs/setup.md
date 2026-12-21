# Set it up at home

This guide takes you from nothing to your Notes syncing between your phone and your laptop.
You do not need to be a programmer.
If Tailscale suits you, the [quick start](quick-start.md) is the same path on one screen.

Copy every command exactly as written.
Lines starting with `#` inside a command box are explanations, not commands.
The steps use the app's English labels; the [Czech guide](cs/setup.md) uses the Czech ones.

## 1. What you are setting up

One machine in your home runs the YourNotes server.
Your phones and laptops open it in a web browser and install it as an app.
A Device is one of those phones, tablets or computers, signed in to your account.
Your Notes live on that one machine, and every Device keeps a copy that works offline.
Nothing is sent to anyone else's computer.
You are the Owner: the first account, and the only one that can invite others.

## 2. Before you start

To run the server on a Mac, follow [Set it up on a Mac](setup-mac.md) instead; it sends you back here for the steps that are the same.

You need:

- A machine that stays switched on: a Raspberry Pi, an old laptop, a home server or a NAS (a storage box for your home network).
  It needs a 64-bit Linux system.
  On a Raspberry Pi, that is the 64-bit Raspberry Pi OS.
- Ports 80 and 443 free on that machine, unless you choose Tailscale in section 3.
  These are the two doors a secure web address uses.
  Some NAS systems use them for their own admin page; on such a NAS, choose Tailscale.
  To check, run `ss -ltn | grep -E ':(80|443) '`: if it prints nothing, both are free.
- Docker on that machine.
  Docker runs the server in a sealed box, so nothing else on the machine is touched.
- 20 to 30 minutes.

You type the commands in a terminal, the window where you type commands to the machine.
You can open it on the machine itself, or over SSH, which opens that window from another computer on your network.
Some commands start with `sudo`, which runs one command as the machine's administrator; it asks for your password.

Check that the machine is 64-bit:

```bash
getconf LONG_BIT
```

It should print `64`.
If it prints `32`, install a 64-bit system first.

If Docker is already on the machine, skip the next three commands and go straight to the check below them.
Otherwise, install Docker with Docker's own script, then let your account use it without `sudo`:

```bash
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER
```

Log out and log in again, or close the SSH connection and open it again, so the last line takes effect.
Docker's page <https://docs.docker.com/engine/install/> shows other ways to install it.
To check Docker is ready, run:

```bash
docker compose version
```

It should print `Docker Compose version` followed by a number.
Compose is the part of Docker that starts the server and its helpers together.

## 3. Choose how your Devices will reach it

Browsers let an app work offline and use the microphone and camera only when its address is secure.
A secure address starts with `https://` and has a certificate the browser trusts: the server's proof of who it is.
So the first choice is how your Devices get that secure address.
Pick one of the three ways below and note its settings; you type them in [section 4](#4-start-it).

| Way | Works away from home | Extra app on each Device | Router changes | Certificate to install on each Device |
|---|---|---|---|---|
| 3a. Tailscale (recommended) | Yes | Tailscale | No | No |
| 3b. Your own domain | Yes | No | Yes | No |
| 3c. Only at home | No, only on your home Wi-Fi | No | One small one | Yes |

If you are unsure, choose Tailscale.
Choose "Only at home" if you do not want to install anything extra and only use YourNotes at home.

### 3a. Tailscale (recommended)

Tailscale is a free private network between your own devices.
It gives YourNotes a name like `yournotes.tail1234.ts.net` with a real certificate, works away from home, and needs no changes to your router.
Tailscale runs in its own sealed box next to the server, so you do not install it on the machine.

1. Install Tailscale on every phone and laptop that will use YourNotes: <https://tailscale.com/download>.
   On the first one, sign in, or create a Tailscale account; sign in with the same account everywhere.
   On a phone, open the Tailscale app and switch it on; it should say "Connected".
   Leave it on whenever you want YourNotes to sync.
   The machine that runs the server needs it only if you also use YourNotes on that machine, since the server answers only through Tailscale.
2. Open the DNS page of the Tailscale admin console: <https://login.tailscale.com/admin/dns>.
   Turn on **MagicDNS**, which gives each of your machines a name instead of a number.
   Then turn on **HTTPS Certificates**.
   Tailscale warns that the server's name will be written into a public list of certificates.
   That is true of every certificate: the name becomes public, but the machine does not become reachable from the internet.
3. On the same DNS page, find your **tailnet name**, for example `tail1234.ts.net`.
   Your server's address will be `yournotes.` followed by it: `yournotes.tail1234.ts.net`.

Your settings, with your own tailnet name instead of the example:

```bash
YOURNOTES_HOST=yournotes.tail1234.ts.net
YOURNOTES_TLS=auto
COMPOSE_FILE=compose.yml:compose.tailscale.yml
```

The `COMPOSE_FILE` line adds `compose.tailscale.yml`, which runs Tailscale next to the server.
You sign the server in to Tailscale once, right after it first starts, in section 4.
To give the server another name than `yournotes`, change `--hostname=yournotes` in that sign-in command, for example to `--hostname=notes`.
Then use the same name in `YOURNOTES_HOST` instead, for example `notes.tail1234.ts.net`.

### 3b. Your own domain

Use this if you own a domain name, for example `example.com`, and want YourNotes reachable from anywhere on the internet.
It needs your router to let the internet in, which is why it is not the recommended way.

::: details Show the steps for your own domain

1. At your domain provider, add an `A` record for a name such as `notes.example.com`.
   An `A` record tells the internet which address a name points to.
   Point it to your home's public IP address, the address your home has on the internet; <https://ifconfig.me> shows it.
2. In your router, forward ports `80` and `443` to the machine's address on your home network.
   Port forwarding tells the router to pass visitors from the internet on to that one machine.
   Your router's manual shows where to set it.

Your settings:

```bash
YOURNOTES_HOST=notes.example.com
YOURNOTES_TLS=auto
```

:::

### 3c. Only at home, without internet

Use this if the machine should never be reachable from outside your home network.
Your Devices sync only while they are on the same Wi-Fi as the machine; away from home they keep working offline and catch up when they are back.
The server makes its own certificate, and each Device has to be told to trust it once.

::: details Show the steps for only at home

1. Find the machine's address on your home network:

   ```bash
   hostname -I
   ```

   It prints one or more addresses separated by spaces, for example `192.168.1.50 172.17.0.1`.
   Use the one that starts with `192.168.` or `10.`.
   Ignore any that start with `172.` (Docker's own) or `100.` (Tailscale's), and the long ones with colons in them.
2. In your router, reserve that address for the machine, so it never changes.
   Routers call this "DHCP reservation" or "static lease": the router then always gives the machine the same address.
   Your router's manual shows where to set it.
   Without it, the address can change after a restart and your Devices lose the server.

Your settings, with your own address:

```bash
YOURNOTES_HOST=192.168.1.50
YOURNOTES_TLS=internal
```

:::

## 4. Start it

Make a folder for YourNotes and download its files into it:

```bash
mkdir yournotes
cd yournotes
curl -fsSLO https://raw.githubusercontent.com/soukupj00/your-notes-be/v0.1.1/compose.yml
curl -fsSLO https://raw.githubusercontent.com/soukupj00/your-notes-be/v0.1.1/compose.tailscale.yml
curl -fsSLO https://raw.githubusercontent.com/soukupj00/your-notes-be/v0.1.1/Caddyfile
curl -fsSLO https://raw.githubusercontent.com/soukupj00/your-notes-be/v0.1.1/.env.example
```

::: warning Tried YourNotes on this machine before?
One machine runs one YourNotes server.
Its data is stored under the fixed name `yournotes`, whichever folder you start it from, so a new folder does not give you an empty server: it starts on the Notes and accounts of the earlier try, and no "No Owner yet" link appears.
If `mkdir yournotes` says the folder exists, you are in that situation.
To begin again with nothing, first follow [Start again from scratch](look-after.md#start-again-from-scratch).
:::

Make your own settings file from the example and open it in a text editor:

```bash
cp .env.example .env
nano .env
```

Change the `YOURNOTES_HOST` and `YOURNOTES_TLS` lines to your settings from [section 3](#3-choose-how-your-devices-will-reach-it).
With Tailscale, also find the line `# COMPOSE_FILE=compose.yml:compose.tailscale.yml` and delete the `# ` at the start.
Leave everything else as it is.
Save with `Ctrl+O` and `Enter`, then close the editor with `Ctrl+X`.

Start YourNotes:

```bash
docker compose up -d
```

The first start downloads the server and Caddy, the program in front of it that looks after the secure address, and with Tailscale also Tailscale itself.
That takes a minute or two.
When it has finished, check that everything started:

```bash
docker compose ps
```

Every line should say "Up".
If one is missing, or `docker compose up -d` ended with an error, the link in the next steps will not open: see [When something goes wrong](look-after.md#when-something-goes-wrong) first.

With Tailscale, now sign the server in to Tailscale, once:

```bash
docker compose exec tailscale tailscale up --hostname=yournotes
```

It prints "To authenticate, visit:" and a link.
Open the link in a browser on any device, for example your laptop, and sign in with the same Tailscale account as on your phone.
The command waits as long as it takes, and prints "Success." once you have signed in; until then, the terminal accepts no other command.
If you closed the terminal before that, run the command once more; it prints the link again.
The server stays signed in from now on, also after restarts and upgrades.

Then open the Machines page of the admin console, <https://login.tailscale.com/admin/machines>, which now lists the server:

1. Check that it is called `yournotes`, the name from the sign-in command, and that its full name, shown when you click it, is the one in `YOURNOTES_HOST`.
   If it is called `yournotes-1`, an older machine called `yournotes` is still listed, for example from an earlier try.
   If that older machine is a server you still use, leave it: give the new server another name instead, as described at the end of [section 3a](#3a-tailscale-recommended).
   Otherwise remove the old one: open the menu at the end of its row, choose "Remove" and confirm.
   Then open the menu of `yournotes-1`, choose "Edit machine name", untick "Auto-generate from OS hostname", type `yournotes` and save.
   Run `docker compose restart caddy`, so the server fetches the certificate for the new name right away.
2. Open the menu at the end of the server's row and choose "Disable Key Expiry".
   Otherwise Tailscale signs the server out after 180 days, and your Devices can no longer reach it.

If the sign-in command fails, or the server is not listed, see [When something goes wrong](look-after.md#when-something-goes-wrong).

A few seconds after `docker compose up -d` has finished, show the server's newest messages:

```bash
docker compose logs --tail 40 yournotes
```

Look for the line "No Owner yet": under it are a link and a large square QR code.
If you do not see it, show more lines by changing `40` to `100`.
The link looks like `https://yournotes.tail1234.ts.net/pair#…` with a long code at the end.
Check that the address in it is the one you chose in section 3.
If it says `localhost` or something else, `YOURNOTES_HOST` in `.env` is not set right: fix it and run `docker compose up -d` again.

<!-- screenshot: the server log showing "No Owner yet", the Pairing Link and the QR code -->

::: warning Treat the link as a key
Whoever opens this link first becomes the Owner of your server.
Do not share it or post it anywhere, and use it yourself straight away.
:::

The link works once.
Each restart makes a new one, and the old one stops working; so does each `docker compose up -d` after a change to `.env`.
Always use the link from the newest start.
To get a fresh link at any time before you have created the Owner, run these, waiting a few seconds before the second:

```bash
docker compose restart yournotes
docker compose logs --tail 40 yournotes
```

With the at-home way (3c), every Device has to trust the server's certificate before you open YourNotes on it.
Follow [Trust the certificate](trust-the-certificate.md) for the Device you use in section 5 now, and for each later Device before you add it.

## 5. Create the Owner

The link from section 4 is a Pairing Link: a one-time link, also shown as a QR code, that signs a Device in.
Pick the Device you want to use YourNotes on first, for example your phone.

1. With Tailscale, make sure the Tailscale app on it is switched on.
   At home, make sure it is on your home Wi-Fi.
2. Scan the QR code from section 4 with its camera, or type the link into its browser exactly, including everything after the `#`.
3. The page "Create the Owner" opens.
   Choose a username without spaces and a password of at least 8 characters.
   The field "Device name" is filled in already, for example "Chrome on Android"; it is how this Device appears in your list of Devices, and you may change it.
4. Tap "Create the Owner".
   You are now the Owner, and this Device is signed in.

<!-- screenshot: the "Create the Owner" page on a phone -->

Write the password down somewhere safe.
New Devices normally join by scanning a link from a Device that is already signed in, so you will rarely type it.
But when no signed-in Device is left to show a link, for example after losing your only phone, the password is the way back in.

This first link is now used up.
Opened on a second Device, it shows "Add this Device", and tapping "Sign in" then asks you to create an account.
Stop there: the link cannot do that any more, and your account already exists.
Add every other Device through [section 6](#6-add-your-other-devices) instead.

Now install YourNotes as an app on this Device.
Open Settings in YourNotes with the gear icon at the top: under "Install YourNotes", tap "Install", or follow the steps shown there for your browser.
On an iPhone or iPad, that is the Share button, then "Add to Home Screen".

Always install it from your server's address, as above.
YourNotes syncs with the server it was opened from, so a copy installed from anywhere else never reaches your server.

## 6. Add your other Devices

Do this for each phone, tablet or laptop you want to sync.

1. On a Device that is already signed in, open Settings with the gear icon at the top.
   Tap your account at the top of Settings and, under "Devices", tap "Add a Device".
   It shows a new Pairing Link as a QR code.
2. On the new Device, check it can reach the server: Tailscale switched on, or on your home Wi-Fi.
   With the at-home way (3c), [trust the certificate](trust-the-certificate.md) on it first.
3. Scan the QR code with the new Device's camera.
   A laptop has no camera to scan with: tap "Copy link" instead, send the link to the laptop, for example by email to yourself, and open it in the laptop's browser.
4. The page "Add this Device" opens, with its Device name filled in; tap "Sign in".
   The Device is signed in to your account without a password, and your Notes start to arrive.
5. Install it as an app, as in [section 5](#5-create-the-owner).

<!-- screenshot: Settings, Account, Devices with the "Add a Device" button -->
<!-- screenshot: the Pairing Link QR code shown by "Add a Device" -->
<!-- screenshot: the "Add this Device" page on the new phone -->

The link works once and for ten minutes.
A link from "Add a Device" never asks for a username or a password.
If the page asks you to create an account, the link has run out or was used: stop, and tap "Add a Device" again for a new one.

A Device can also sign in without a link.
Open the server's address in its browser, open Settings with the gear icon, and tap "Sign in" at the top; then type your username and password.
Use this when no signed-in Device is at hand, or when you want YourNotes in a second browser on the same computer.

To check that sync works, write a Note on one Device and wait a few seconds: it appears on the other.

Each Device shows up in Settings, on your account's page, under "Devices".
If you lose one, tap "Remove" next to it there; it is signed out and nothing else changes.

## 7. Add a household member

1. As the Owner, open Settings, tap your account at the top and, under "Members", tap "Invite a member".
   It shows a QR code.
2. The other person makes sure their phone can reach the server, as in [section 6](#6-add-your-other-devices).
   With Tailscale, that means you share the machine `yournotes` with them in Tailscale, or they sign in to the same Tailscale account.
3. They scan the QR code.
   The page first says "Add this Device"; they tap "Sign in", and it changes to "Join".
4. They choose their own username and password and tap "Create my account".

Their Notes are separate from yours: neither of you sees the other's Notes in the app.
The invitation works once and for ten minutes.

## Next

Your server is running.

- [Look after your server](look-after.md): set up backups now, before you need them; also how to upgrade and what to do when something goes wrong.
- [Who can see what](who-can-see-what.md): who can reach the server and read your Notes, for each way.
- [PostgreSQL or an S3 bucket](setup-backends.md): only if you want the records or the Attachments somewhere other than the machine; almost every home does not.
