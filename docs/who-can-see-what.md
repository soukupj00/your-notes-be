# Who can see what

Your Notes are kept on your machine and on your own Devices, not on a company's computers.
This page says plainly who else can reach the server and read what is on it.

## Who can reach the server

That depends on the way you chose in [the setup guide](setup.md#3-choose-how-your-devices-will-reach-it).

| How you set it up | Who can reach the server |
|---|---|
| 3a. Tailscale | Devices signed in to your Tailscale account, and anyone you share the machine with in Tailscale |
| 3b. Your own domain | Anyone on the internet |
| 3c. Only at home | Anyone on your home network |

With Tailscale, the machine also answers on your home network, so someone there who knows how could reach the server as well.

Reaching the server is not the same as reading your Notes: everyone still needs an account, or a Share Link.

## Who can read your Notes

- You, on your signed-in Devices.
- Whoever runs the server.
  They can read the database, and with it every Note of every account on it.
  In a household that is usually you; choose who runs it with that in mind.
  There is no end-to-end encryption: the server stores Notes as they are.
- Anyone who holds a Share Link to one of your Notes and can reach the server.
  A Share Link is a read-only link to one Note that you make with "Share"; it opens for anyone who has it, signed in or not.
  With Tailscale or at home, that is only people who can reach the server as the table shows; with your own domain, the whole internet.
  "Stop sharing" turns the link off.

A household member's Notes are separate from yours in the app: neither of you sees the other's Notes.
They are not separate from the person who runs the server.

## Copies elsewhere

- A Server Backup is a complete copy of everything, Share Links included; keep backups as safe as the machine itself.
- If you keep Attachments (photos, recordings and files added to Notes) in an S3 bucket ([section 1 of the backends page](setup-backends.md#1-keep-attachments-in-an-s3-bucket)), the storage provider holds them too and can read them.
- If you keep the records on a PostgreSQL server someone else runs ([section 2 of the backends page](setup-backends.md#2-keep-the-records-in-postgresql)), they can read your Notes too.
