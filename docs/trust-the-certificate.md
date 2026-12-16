# Trust the certificate

This page is only for the at-home way, [3c in the setup guide](setup.md#3c-only-at-home-without-internet).
Skip it with Tailscale or your own domain.

A certificate is the server's proof of who it is, and the browser checks it before it calls an address secure.
With the at-home way, the server makes its own certificate, which no browser knows yet.
So every Device has to be told once to trust it, before you open YourNotes on it.
That includes the machine the server runs on, if you open YourNotes in a browser there: the certificate is made inside the server's sealed box, and the machine's browsers do not know it either.
Otherwise the browser warns that the connection is not private, and the app cannot work offline.

## Copy the certificate

In the `yournotes` folder on the machine, copy the certificate out of the server:

```bash
docker compose cp caddy:/data/caddy/pki/authorities/local/root.crt ./yournotes-root.crt
```

Send the file `yournotes-root.crt` to each Device, for example by email to yourself.

## Trust it on each Device

- **iPhone or iPad**: open the file in Safari or Mail and allow the download.
  Go to Settings, General, VPN & Device Management, tap the profile whose name starts with "Caddy Local Authority" and tap Install.
  Then go to Settings, General, About, Certificate Trust Settings, and switch it on.
  Both parts are needed; the second is easy to miss.
- **Android**: go to Settings, Security, Encryption & credentials, Install a certificate, CA certificate, and pick the file.
  The menu names differ a little between phone makers; search Settings for "certificate".
- **Windows**: double-click the file, click Install Certificate, choose Local Machine, then "Place all certificates in the following store", Browse, Trusted Root Certification Authorities.
- **Mac**: double-click the file to add it to Keychain Access, double-click the certificate there, open Trust, and set "When using this certificate" to Always Trust.
- **Firefox on any computer** keeps its own list: open Settings, search for "certificates", click View Certificates, open Authorities, click Import, pick the file and tick "Trust this CA to identify websites".

Close and reopen the browser afterwards.
To check it worked, open `https://` followed by your address, for example `https://192.168.1.50`: it should open without a warning.
Then go back to [Create the Owner](setup.md#5-create-the-owner), or to [Add your other Devices](setup.md#6-add-your-other-devices) for a later Device.
