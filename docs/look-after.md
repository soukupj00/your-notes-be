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

## When something goes wrong

**The browser warns that the connection is not private.**
With the at-home way (3c), this Device does not trust the certificate yet; [trust it](trust-the-certificate.md), and on an iPhone make sure the switch in Certificate Trust Settings is on.
With Tailscale, check that HTTPS Certificates is on in the admin console and that the `COMPOSE_FILE` line in `.env` has no `#` in front; `docker compose logs caddy` shows what went wrong.
With Tailscale or your own domain the warning has no way to continue: the server tells browsers to accept only a valid certificate for a week, so the fix is the server's certificate, not the Device.

**The QR link does not open, or the app says "Could not reach your server".**
The Device cannot reach the server: with Tailscale, check the Tailscale app is switched on and says "Connected"; at home, check the Device is on the home Wi-Fi, not mobile data.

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

**`docker compose up -d` fails with an error that names `/var/run/tailscale`.**
The `COMPOSE_FILE` line is set, but Tailscale is not running on this machine.
Install it and run `sudo tailscale up`, as in [3a](setup.md#3a-tailscale-recommended); without Tailscale, put the `#` back in front of the line.

**The log says "No Owner yet" although you already set up.**
The log keeps messages from earlier starts; look only at the newest lines:

```bash
docker compose logs --tail 40 yournotes
```

If the newest start still says "No Owner yet", the server is starting with empty data.
That happens after `docker compose down -v`, which deletes all stored data.
[Restore a backup](#restore) to get your Notes back.
