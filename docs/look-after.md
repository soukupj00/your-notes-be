# Look after your server

How to back up and restore YourNotes, upgrade it, reset a forgotten password, and fix what goes wrong.
Run every command in a terminal on the machine, from inside the `yournotes` folder of the [setup guide](setup.md).

## Back up

Everything YourNotes knows is stored inside Docker, in a Docker volume: a storage area Docker keeps for the server, apart from your own files.
A backup copies it into a `backups` folder next to your settings, where you can copy it onto a USB stick or another computer.
That copy holds every account, Note, label and Attachment (a photo, recording or file added to a Note).

The first time, make the folder and hand it to the account YourNotes runs as inside Docker, number 1000:

```bash
mkdir -p backups && sudo chown 1000:1000 backups
```

Make a backup now:

```bash
docker compose run -T --rm -v "$PWD/backups:/backups" yournotes node dist/cli.js backup /backups/$(date +%F)
```

It makes a folder named after today's date, for example `backups/2026-09-28`, and prints "Backed up" with how many records of each kind it copied.
It is safe to run while YourNotes is in use.
It works the same with the records in PostgreSQL or the Attachments in an S3 bucket ([PostgreSQL or an S3 bucket](setup-backends.md)): the folder holds both.
A second backup on the same day needs a different name, for example `/backups/$(date +%F)-evening`.
If a backup stops halfway, its folder has no `manifest.json` in it; delete the folder and run the command again.

Only that account may read a backup, since it holds everything, Share Links included.
On most machines it is your own account; if it is not, copying or deleting a backup needs `sudo`:

```bash
sudo rm -r backups/2026-09-28
```

::: warning Never run `docker compose down -v`
The `-v` deletes the Docker volumes, and with them every Note, account and Attachment on the server.
Plain `docker compose down` is safe.
The one time `-v` is right is when you mean to throw everything away: see [Start again from scratch](#start-again-from-scratch).
:::

### Back up every night

cron is the machine's scheduler: it runs a command at set times.
To back up every night at 3:00, open its list:

```bash
crontab -e
```

The first time, it may ask which editor to use; choose `nano`.
Add this line at the bottom, replacing `/home/you/yournotes` with your folder (`pwd` prints it):

```bash
0 3 * * * cd /home/you/yournotes && docker compose run -T --rm -v "$PWD/backups:/backups" yournotes node dist/cli.js backup /backups/$(date +\%F)
```

The `\%` is on purpose: the scheduler needs it.
Old backups are not removed automatically; delete them from time to time.

## Restore

::: warning Restore replaces everything
Restoring puts the whole server back to the moment of the backup.
Anything written after it is gone from the server, and Devices added after it are signed out and must be added again.
It is for when the machine's data is lost or broken, not for undoing one change.
:::

```bash
# Stop YourNotes first: the next line empties its data even while it runs.
docker compose down
docker compose run --rm -v "$PWD/backups/2026-09-28:/backup:ro" yournotes sh -c 'rm -rf /data/* && node dist/cli.js restore /backup'
docker compose up -d
```

Put the date of the backup you want in the second line; it prints "Restored", or says what is wrong with a damaged backup and loads none of it.
With PostgreSQL or an S3 bucket, follow [Restore with PostgreSQL or a bucket](setup-backends.md#4-restore-with-postgresql-or-a-bucket) instead.

## Upgrade

Each release has a version number such as `v0.2.0`; the releases are listed on <https://github.com/soukupj00/your-notes-be/releases>.
There is no way back to an older version except restoring a backup, so every upgrade starts with one.

1. [Make a backup](#back-up).
   Back up before you edit `.env`; the backup must be made by the version you are leaving.
2. Open your settings (`nano .env`), change the `YOURNOTES_VERSION` line to the new number, and save.
3. Download the new release's files over the old ones, with the new number in the first line:

   ```bash
   V=v0.2.0
   curl -fsSLO https://raw.githubusercontent.com/soukupj00/your-notes-be/$V/compose.yml
   curl -fsSLO https://raw.githubusercontent.com/soukupj00/your-notes-be/$V/compose.tailscale.yml
   curl -fsSLO https://raw.githubusercontent.com/soukupj00/your-notes-be/$V/Caddyfile
   curl -fsSLO https://raw.githubusercontent.com/soukupj00/your-notes-be/$V/.env.example
   ```

   Your own settings live only in `.env`, which this leaves alone, so nothing of yours is lost.
   `.env.example` shows any new settings the release added.
   With Tailscale, this also brings the release's version of Tailscale, which runs next to the server; it stays signed in.
4. Start the new version:

   ```bash
   docker compose pull
   docker compose up -d
   ```

The server updates its data on start by itself.
To go back, set `YOURNOTES_VERSION` to the old number again, download that version's files the same way, and [restore](#restore) the backup.

## Forgot the Owner password

Run:

```bash
docker compose exec yournotes node dist/cli.js reset-owner-password
```

It prints a new password once.
Sign in with it, then write it down.
Devices that are already signed in stay signed in.
A household member who forgot their password asks the Owner, who opens Settings, taps their account at the top and, under "Members", taps "Set a new password" next to that member's name, then tells them the new one.

## Start again from scratch

Use this to wipe a server you only tried out and set it up anew.
It deletes every Note, account and Attachment on the server, and it cannot be undone; [back up](#back-up) first if anything on it matters.

Plain `docker compose down` followed by `docker compose up -d` only restarts the server and keeps everything.
A new folder does not help either: the data is stored under the fixed name `yournotes`, not in the folder.

1. In the `yournotes` folder, stop the server and delete its data:

   ```bash
   docker compose down -v
   ```

2. With Tailscale, remove the old `yournotes` on the Machines page, <https://login.tailscale.com/admin/machines>: open the menu at the end of its row, choose "Remove" and confirm.
   The server's Tailscale login was deleted with the data, so the next sign-in would otherwise be listed as `yournotes-1`.
3. On every Device that opened the old server, delete what the browser kept for its address, so the old copy of the app and its Notes do not come back.
   In Chrome, click the icon at the left of the address, choose "Site settings" and then "Delete data".
   If you installed YourNotes as an app, remove the app too.
4. Start the server again from [section 4 of the guide](setup.md#4-start-it), at `docker compose up -d`; the folder and its `.env` can stay as they are.
5. With the at-home way (3c), [trust the certificate](trust-the-certificate.md) again on every Device.
   The server made a new one, and the old one no longer matches.

## When something goes wrong

**The browser warns that the connection is not private.**
With the at-home way (3c), this Device does not trust the certificate yet; [trust it](trust-the-certificate.md), and on an iPhone make sure the switch in Certificate Trust Settings is on.
With Tailscale, `YOURNOTES_HOST` in `.env` has to be exactly the server's full name, shown when you click it on the Machines page, <https://login.tailscale.com/admin/machines>.
If the server is called `yournotes-1` there, an older `yournotes` is still listed: remove the old one and rename the new one, as in [section 4 of the guide](setup.md#4-start-it).
Also check that HTTPS Certificates is on in the admin console; after turning it on, run `docker compose restart caddy`.
After a change to `.env`, run `docker compose up -d`; if the warning stays, `docker compose logs caddy` shows what went wrong.
With Tailscale or your own domain the warning has no way to continue: the server tells browsers to accept only a valid certificate for a week, so the fix is the server's certificate, not the Device.

**The QR link does not open, or the app says "Could not reach your server".**
The Device cannot reach the server: with Tailscale, check the Tailscale app is switched on and says "Connected"; at home, check the Device is on the home Wi-Fi, not mobile data.
With Tailscale, if every Device is connected and none reaches the server, restart Caddy:

```bash
docker compose restart caddy
```

The server's Tailscale shares Caddy's network, so when Caddy restarts on its own, for example after a crash, Tailscale loses it until this command restarts both.
If that does not help, check that `yournotes` is on the Machines page, <https://login.tailscale.com/admin/machines>; if it is missing or its key has expired, see the entry about it below.

**Settings shows no "Sign in" button.**
The button appears only when the app has reached a server that already has an Owner.
What the top of Settings shows instead tells you why it is missing.

- "Notes stay on this Device" with "Back up" and "Sync with your own server": the app got no answer from a server.
  Check that the address bar shows your server's address; a copy of the app opened or installed from anywhere else has no server behind it.
  Then open a private (incognito) window in the same browser and open your address followed by `/api` there, for example `https://192.168.1.50/api`.
  A normal window is no use for this check: once the browser has saved the app, the app answers that address itself and shows "not found".
  The private window should show a page of text that starts with `{"_links"`.
  If it does not load or shows a warning, the Device cannot reach the server or does not trust its certificate: see the first two entries above.
  With the at-home way (3c) that includes the machine the server runs on, and every Device again after [starting from scratch](#start-again-from-scratch).
  If it does show that text, the server is fine and the normal window is running an old saved copy of the app: delete the data the browser keeps for the address and open it again.
- "Notes stay on this Device" with only "Setup guide": the server has no Owner yet.
  Create one with the link from `docker compose logs --tail 40 yournotes`, as in [section 4 of the guide](setup.md#4-start-it).

**The page says "This link has expired or was already used".**
Every link works once.
If you already created the Owner on another Device, this is expected: [add this Device](setup.md#6-add-your-other-devices) from a signed-in one instead.
A link from "Add a Device" or "Invite a member" also runs out after ten minutes; tap the button again for a new one.
If nobody has created the Owner yet, run `docker compose restart yournotes`, wait a few seconds, and use the new link from `docker compose logs --tail 40 yournotes`.

**A link asks you to create an account, but you were not invited.**
Only an invitation from "Invite a member", or the very first link for the Owner, creates an account.
Any other link that asks for a new username and password has run out or was used: stop, and ask for a new link.
If you go on, the page only says "This link has expired or was already used" after you submit.

**The page says "This link is incomplete".**
The long code after the `#` was cut off, which happens when the link is typed by hand or copied only partly.
Scan the QR code instead, or copy the whole link.

**Notes do not appear on the other Device.**
Check that both Devices are listed in Settings, on your account's page, under "Devices", and that both can reach the server.
Check that the app on both was opened from the same address ([Create the Owner](setup.md#5-create-the-owner)): a copy installed from another address syncs with nothing.
Sync happens in the background; switching to another app and back makes it try again at once.

**`docker compose up -d` says "address already in use".**
Another program on the machine already uses port 80 or 443, usually another web server or a NAS's own admin page.
This shows which one:

```bash
sudo ss -ltnp | grep -E ':(80|443) '
```

Stop that program, or run YourNotes on a different machine.
With Tailscale the server uses no ports of the machine, so there this error means Docker Compose is too old to read `compose.tailscale.yml`: see the entry about that below.

**`yournotes` is missing from the Machines page of Tailscale, or its key has expired.**
The server is not signed in to Tailscale.
Sign it in again with the command from [section 4 of the guide](setup.md#4-start-it):

```bash
docker compose exec tailscale tailscale up --hostname=yournotes
```

Open the link it prints, sign in, and wait for "Success.".
Then check the Machines page and choose "Disable Key Expiry", as in that section.

To move the server to another Tailscale account, or to start its sign-in over, sign it out first:

```bash
docker compose exec tailscale tailscale logout
```

Remove the old machine on the Machines page: open the menu at the end of its row, choose "Remove" and confirm.
Then run the sign-in command above again, sign in with the account you want, and check the Machines page as in section 4.
This touches only the server's Tailscale login, not your Notes.
Another account has another tailnet name, so the server's address changes: put the new one in `YOURNOTES_HOST` in `.env` and run `docker compose up -d`.
YourNotes syncs only with the address it was opened from ([Create the Owner](setup.md#5-create-the-owner)), so every Device has to be added again from the new address.
Open it on one Device and sign in with your username and password, then add the others as in [section 6](setup.md#6-add-your-other-devices).

**The sign-in command says `service "tailscale" is not running`.**
The `COMPOSE_FILE` line in `.env` still starts with `#`, so Tailscale did not start.
Open your settings (`nano .env`), delete the `# ` at the start of that line, save, and start the server again:

```bash
docker compose up -d
```

Then run the sign-in command from [section 4 of the guide](setup.md#4-start-it) again.

**`docker compose` stops with an error that names `compose.tailscale.yml` or `!reset`.**
The Docker on this machine is too old to read `compose.tailscale.yml`, which runs Tailscale next to the server.
Update Docker: on Linux, run the install commands from [section 2 of the guide](setup.md#2-before-you-start) again; on a NAS, update its own Docker or Container package; on a Mac, update Docker Desktop.
Then check that `docker compose version` prints a newer number, and run `docker compose up -d` again.

**The log says "No Owner yet" although you already set up.**
The log keeps messages from earlier starts; look only at the newest lines:

```bash
docker compose logs --tail 40 yournotes
```

If the newest start still says "No Owner yet", the server is starting with empty data.
That happens after `docker compose down -v`, which deletes all stored data.
[Restore a backup](#restore) to get your Notes back.
