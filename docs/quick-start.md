# Quick start with Tailscale

The shortest way to your own YourNotes server, in about 20 to 30 minutes.
It uses Tailscale, a free private network between your own devices, so nothing changes on your router.
The [full guide](setup.md) explains each step, and the two other ways: your own domain, or only at home.

You need a machine that stays switched on and runs 64-bit Linux, such as a Raspberry Pi with the 64-bit Raspberry Pi OS.
You type the commands in its terminal, the window where you type commands, on the machine itself or over SSH from another computer.
`sudo` runs one command as the machine's administrator and asks for your password.

1. **Install Docker**, which runs the server in a sealed box, and let your account use it:

   ```bash
   curl -fsSL https://get.docker.com -o get-docker.sh
   sudo sh get-docker.sh
   sudo usermod -aG docker $USER
   ```

   Then log out and in again, or reconnect over SSH.
2. **Install Tailscale on the machine** and sign it in:

   ```bash
   curl -fsSL https://tailscale.com/install.sh | sh
   sudo tailscale up
   ```

   Open the link the second command prints and sign in.
   Install Tailscale on your phone too (<https://tailscale.com/download>), sign in with the same account and switch it on.
3. **Turn on MagicDNS and HTTPS Certificates** on <https://login.tailscale.com/admin/dns>.
   MagicDNS gives each machine a name; a certificate is what makes the address secure.
   Tailscale warns that the machine's name is written into a public list of certificates: the name becomes public, but the machine does not become reachable from the internet.
   On <https://login.tailscale.com/admin/machines>, click the machine and note its full name, such as `homebox.tail1234.ts.net`.
4. **Download the files** into a new folder:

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

5. **Set your settings** in the editor that opened.
   Change `YOURNOTES_HOST=localhost` to your machine's full name, keep `YOURNOTES_TLS=auto`, and delete the `# ` at the start of the line `# COMPOSE_FILE=compose.yml:compose.tailscale.yml`:

   ```bash
   YOURNOTES_HOST=homebox.tail1234.ts.net
   YOURNOTES_TLS=auto
   COMPOSE_FILE=compose.yml:compose.tailscale.yml
   ```

   Save with `Ctrl+O` and `Enter`, then close with `Ctrl+X`.
6. **Start it**:

   ```bash
   docker compose up -d
   ```

   The first start downloads the server and takes a minute or two.
   Wait a few seconds after it finishes, then read the first-run link:

   ```bash
   docker compose logs --tail 40 yournotes
   ```

   Near the end you see "No Owner yet", a link to your machine's name, and a QR code.
   If there is no link yet, wait a few seconds and run it again.

   ::: warning Treat the link as a key
   Whoever opens it first becomes the Owner of your server; use it yourself straight away.
   :::

7. **Create the Owner**: scan the QR code with your phone, with Tailscale switched on.
   On "Create the Owner", choose a username and a password of at least 8 characters, and write the password down.
   Then install the app: Settings in YourNotes shows "Install YourNotes" with an "Install" button or the steps for your Device.
   On an iPhone, that is the Share button, then "Add to Home Screen".
8. **Add your other Devices**: install Tailscale on each and switch it on.
   On your phone, open Settings, tap your account at the top and, under "Devices", tap "Add a Device".
   Scan the QR code with the new Device, or tap "Copy link" and open it on a laptop, then tap "Sign in".

Done: write a Note on one Device and it shows up on the other a few seconds later.
Next, set up a nightly backup, as [Back up](look-after.md#back-up) shows, starting with its one-time folder step.
If something does not work, see [When something goes wrong](look-after.md#when-something-goes-wrong).
The app in Czech uses other labels; the [Czech guide](cs/quick-start.md) follows them.
