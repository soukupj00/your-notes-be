# Set it up on a Mac

This page sets up the YourNotes server on a Mac, with Apple silicon or an Intel chip.
It covers only what is different on a Mac; for everything else it sends you to the [setup guide](setup.md).
Your phones and laptops use YourNotes the same way, whatever machine runs the server.

Copy every command exactly as written.
Lines starting with `#` inside a command box are explanations, not commands.

## 1. Before you start

You need:

- A Mac that stays at home and switched on, with at least 4 GB of memory.
  It needs one of the three newest major versions of macOS, since Docker Desktop, which runs the server, supports only those.
- 20 to 30 minutes.

You type the commands in Terminal, the app where you type commands to the Mac.
To open it, click Spotlight (the magnifying glass) in the menu bar at the top of the screen, type `Terminal` and click Terminal.
Or open the Applications folder, then Utilities, and double-click Terminal.
It opens in your home folder, which is where the steps below put YourNotes.

### Keep the Mac awake

A Mac that sleeps cannot sync your Notes, so stop it from sleeping by itself:

- **MacBook**: open System Settings, click Battery, then Options, and turn on "Prevent automatic sleeping on power adapter when the display is off".
  Keep it on its power adapter.
- **iMac, Mac mini, Mac Studio or Mac Pro**: open System Settings, click Energy, and turn on "Prevent automatic sleeping when the display is off".

The screen may still turn off; that is fine.
Older versions of macOS name these settings a little differently; search System Settings for "sleep".

Closing a MacBook's lid puts it to sleep.
Leave the lid open, or connect an external display, keyboard and mouse: with a display connected, a MacBook keeps running with the lid closed.

### Install Docker Desktop

Docker Desktop is Docker for the Mac: it runs the server in a sealed box, so nothing else on the Mac is touched.
It is free for personal use, education, non-commercial open source projects and small businesses (fewer than 250 employees and less than $10 million in yearly revenue); larger companies need a paid subscription.

1. Find out which chip your Mac has: open the Apple menu, then About This Mac.
   An item labelled "Chip" means Apple silicon; one labelled "Processor", followed by an Intel name, means an Intel chip.
2. On <https://docs.docker.com/desktop/setup/install/mac-install/>, download "Docker Desktop for Mac with Apple silicon" or "Docker Desktop for Mac with Intel chip" to match.
3. Double-click the downloaded `Docker.dmg` and drag the Docker icon into the Applications folder.
4. Open Docker from the Applications folder and accept Docker's terms; Docker Desktop does not run without that.
5. Click the Docker icon in the menu bar at the top of the screen, then Settings.
   Under General, turn on "Start Docker Desktop when you sign in to your computer" and click Apply.

YourNotes runs only while Docker Desktop runs.
If the Mac restarts, for example after a macOS update or a power cut, YourNotes starts again only once someone signs in to the Mac.
To avoid that, turn on automatic login: open System Settings, click Users & Groups, and choose your account in "Automatically log in as".
It is not available while FileVault is on, and it lets anyone who restarts the Mac use your account.

To check Docker is ready, run this in Terminal:

```bash
docker compose version
```

It should print `Docker Compose version` followed by a number.
Every `docker compose` command in these guides works the same on a Mac.

If the macOS firewall is on (System Settings, Network, Firewall) and macOS asks whether Docker may accept incoming network connections, click Allow.
Otherwise, with your own domain (2b) or only at home (2c), your Devices cannot reach the server.

::: warning Your Notes live inside Docker Desktop
Uninstalling Docker Desktop deletes everything stored in it, every Note on the server included.
Make a [backup](#4-back-up-restore-and-upgrade) before you uninstall it or use the buttons under Troubleshoot, which opens from the whale icon in the menu bar or the bug icon at the top of the Docker Desktop window.
:::

## 2. Choose how your Devices will reach it

The three ways in [section 3 of the setup guide](setup.md#3-choose-how-your-devices-will-reach-it) work on a Mac too; read there which one suits you.
If you are unsure, choose Tailscale.
Below is what differs on a Mac for each way.
Note your settings; you type them in [section 3](#3-start-it).

### 2a. Tailscale (recommended)

Follow [3a in the setup guide](setup.md#3a-tailscale-recommended); its steps and settings are the same on a Mac.
YourNotes brings its own Tailscale, so the Mac needs no Tailscale for the server.
Your phones and laptops still need it, and so does the Mac if you also use YourNotes on it.

### 2b. Your own domain

Follow [3b in the setup guide](setup.md#3b-your-own-domain).
Docker Desktop opens ports 80 and 443 on the Mac by itself.
In your router, forward them to the Mac's address; [find it and keep it fixed](#find-the-address-of-the-mac) first.

### 2c. Only at home

Follow [3c in the setup guide](setup.md#3c-only-at-home-without-internet), but find the Mac's address as [below](#find-the-address-of-the-mac) instead of with `hostname -I`.
Each Device then trusts the server's certificate once, as [Trust the certificate](trust-the-certificate.md) shows; it has a step for Macs too.

### Find the address of the Mac

You need this for 2b and 2c.

1. Open System Settings, click Wi-Fi, then Details next to the network the Mac is on, and TCP/IP.
   "IP address" shows the Mac's address, for example `192.168.1.50`.
   With a network cable, click Network instead, then the cable connection, Details and TCP/IP.
2. In your router, reserve that address for the Mac, so it never changes, as [3c in the setup guide](setup.md#3c-only-at-home-without-internet) explains.
3. On Wi-Fi, check "Private Wi-Fi address" in the same Details: it should say Fixed or Off, not Rotating.
   A rotating one changes every two weeks, and the router then no longer gives the Mac its reserved address.

A MacBook taken to another network gets a different address there.
Your Devices reach the server only while the Mac is back home on your own network.

## 3. Start it

In Terminal, make a folder for YourNotes and download its files into it:

```bash
mkdir yournotes
cd yournotes
curl -fsSLO https://raw.githubusercontent.com/soukupj00/your-notes-be/v0.1.0/compose.yml
curl -fsSLO https://raw.githubusercontent.com/soukupj00/your-notes-be/v0.1.0/compose.tailscale.yml
curl -fsSLO https://raw.githubusercontent.com/soukupj00/your-notes-be/v0.1.0/Caddyfile
curl -fsSLO https://raw.githubusercontent.com/soukupj00/your-notes-be/v0.1.0/.env.example
```

Make your own settings file from the example and open it in a text editor:

```bash
cp .env.example .env
nano .env
```

On a Mac, `nano` opens a similar editor called pico; the keys below are the same.
Change the `YOURNOTES_HOST` and `YOURNOTES_TLS` lines to your settings from [section 2](#2-choose-how-your-devices-will-reach-it).
With Tailscale, also find the line `# COMPOSE_FILE=compose.yml:compose.tailscale.yml` and delete the `# ` at the start.
Leave everything else as it is.
Save with `Control+O` and `Return`, then close the editor with `Control+X`.

Start YourNotes:

```bash
docker compose up -d
```

The first start downloads the server and its helpers; that takes a minute or two.

With Tailscale, now sign the server in to Tailscale, once:

```bash
docker compose exec tailscale tailscale up --hostname=yournotes
```

It prints "To authenticate, visit:" and a link; open the link and sign in with the same Tailscale account as on your phone.
The command waits until you have, then prints "Success.".
Then check the server on the Machines page and choose "Disable Key Expiry", as [Start it](setup.md#4-start-it) in the setup guide shows.

From here on, the setup guide applies unchanged.
Read the first-run link from the log as in [Start it](setup.md#4-start-it), then go on with [Create the Owner](setup.md#5-create-the-owner), [Add your other Devices](setup.md#6-add-your-other-devices) and [Add a household member](setup.md#7-add-a-household-member).

## 4. Back up, restore and upgrade

[Look after your server](look-after.md) works on a Mac too: run its commands in Terminal, inside the `yournotes` folder.
Two things differ.

The first time, make the `backups` folder without the `sudo chown` part:

<!-- CHECK: backups folder on Docker Desktop -->
```bash
mkdir -p backups
```

Docker Desktop lets the server write into folders under your home folder, so the backups land in `yournotes/backups` as described there.

For a backup every night, add a line to the scheduler's list instead of the one in the guide.
Paste the command into Terminal, replace `/Users/you/yournotes` in it with your folder (`pwd` prints it), and press `Return`:

```bash
(crontab -l 2>/dev/null; echo '0 3 * * * cd /Users/you/yournotes && PATH="$HOME/.docker/bin:/usr/local/bin:$PATH" docker compose run -T --rm -v "$PWD/backups:/backups" yournotes node dist/cli.js backup /backups/$(date +\%F)') | crontab -
```

If macOS asks whether Terminal may administer the computer, click OK.
To check, run `crontab -l`: it should print the line once.

The scheduler does not find Docker on its own; the `PATH=` part tells it where Docker is.
It runs only while the Mac is awake, which [section 1](#keep-the-mac-awake) took care of.
Keep the `yournotes` folder directly in your home folder: macOS guards Desktop, Documents and Downloads, and may keep the scheduler out of them.

Restore and upgrade work exactly as the guide shows.

## When something goes wrong on a Mac

Most problems and their fixes are in [When something goes wrong](look-after.md#when-something-goes-wrong).
Two are different on a Mac.

**A command says "Cannot connect to the Docker daemon".**
Docker Desktop is not running.
Open Docker from the Applications folder, wait a minute, and run the command again.

**`docker compose up -d` says "address already in use".**
Another program on the Mac already uses port 80 or 443.
This shows which one:

```bash
sudo lsof -nP -iTCP:80 -iTCP:443 -sTCP:LISTEN
```

Quit that program, or run YourNotes on a different machine.
