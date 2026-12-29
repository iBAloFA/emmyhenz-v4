# EmmyHenz V4 — WhatsApp Bot Backend

Real WhatsApp bot (Baileys) that mirrors the live site's command set: AI chat, downloads,
media tools, group admin shields, reminders, sudo, broadcasts — with session auth,
per-chat settings and a persistent reminder scheduler.

> ⚠️ **Ban risk warning:** Baileys automates WhatsApp via reverse-engineered Web protocol.
> Use a dedicated number (not your main one), keep traffic human-like, and never mass-message
> strangers. The owner `.bc` broadcast paces itself at 1.2s per chat. Nothing here guarantees
> your number can't be banned.

## 1. What you need

- Node.js 18+ (20 LTS recommended) **or** Docker
- A spare WhatsApp number to dedicate to the bot
- Optional on the server: `yt-dlp` + `ffmpeg` (downloads, MP3 conversion) — the Docker image includes them

## 2. Quick start (plain Node)

```bash
cd bot
npm install
cp .env.example .env      # edit OWNER_NUMBERS to your WhatsApp number
npm start
```

On first run the bot prints a QR code (terminal + `data/qr.png`). Scan it:
**WhatsApp → Settings → Linked devices → Link a device.**

Prefer a code? Put your number in `.env` as `PAIR_NUMBER=2348...` and the bot prints a
pairing code instead — enter it under "Link a device" with the code option.

Credentials are stored in `data/auth/`. Once paired, restarts are automatic — no re-scan.

## 3. Docker (recommended for VPS)

```bash
cd bot
cp .env.example .env      # edit OWNER_NUMBERS
docker compose up -d --build
docker compose logs -f    # watch the QR appear, scan once
```

Sessions/settings/reminders persist in `./data/` (mounted volume).

## 4. Owner commands

Set `OWNER_NUMBERS` in `.env` (digits, with country code, comma separated). Only owners
(or users granted `.sudo`) can run: `.bc` (broadcast), `.stats`, `.sudo`, `.session`, `.eval`, `.restart`.

## 5. Plug the bot into the live site

In the site's `app.js`:

```js
var CONFIG = {
  botWhatsApp: '2348XXXXXXXXX',   // the bot number, digits only
  ...
};
```

Then every AI reply gets a "Continue on WhatsApp" button that deep-links the user into a
chat with the bot. Redeploy the site and the funnel is live.

## 6. Commands (72)

Prefix is `.` by default (change via `PREFIX` in `.env`). Send `.menu` in WhatsApp for the
full list. Highlights:

| Area | Commands |
|---|---|
| AI | `.ai` `.imagine` `.summary` `.code` `.voice` `.translate` |
| Download | `.download` `.tiktok` `.instagram` `.facebook` `.video` `.vv` `.vv2` `.hd` |
| Media | `.sticker` `.toimg` `.compress` `.meme` `.tomp3` |
| Group | `.welcome` `.antilink` `.antichannelfwd` `.antigroupstatus` `.chreact` `.autolike` `.autoview` `.autoreply` `.pollvote` |
| Automation | `.schedule` `.remind` `.antidelete` `.fwd` |
| Security/Owner | `.password` `.sudo` `.backup` `.session` `.bc` `.stats` `.eval` `.restart` |
| Utility | `.menu` `.help` `.ping` `.plan` `.qr` `.weather` `.calc` `.vcf` `.ip` `.site` |

## 7. Tests

```bash
npm test        # node --test test/ — no WhatsApp connection needed
```

## 8. Ops notes

- **Antidelete** keeps an in-memory buffer of the last 500 messages and re-sends deleted text.
- **Reminders** persist to `data/reminders.json` and are re-armed on every start.
- **Per-chat settings** live in `data/chats/<number>.json` — back one up with `.backup`.
- To re-pair from scratch: stop the bot, delete `data/auth/`, start again.
- Railway/Render: point the service at this folder, add a persistent volume mounted at `/app/data`,
  set the `.env` values as environment variables. Without a persistent volume you re-scan the QR
  on every deploy.
- `sharp`, `yt-dlp`, `ffmpeg` degrade gracefully: commands reply with a clear message instead
  of crashing when a library/binary is missing.
- The bot loads `.env` from this folder automatically (Node and Docker alike — no extra tools).
- On any non-logout disconnect the socket reconnects automatically with exponential backoff
  (2s → 60s cap). Only a "logged out / device unlinked" event needs manual re-pairing.

## 9. 24/7 on this Windows PC

Two things make the bot stay online without babysitting:

1. **Auto-start at logon + no sleep** — run once from PowerShell in the bot folder:

   ```powershell
   cd C:\Users\HP\Desktop\NETRAD\DOLLSVIEWER\bot
   powershell -ExecutionPolicy Bypass -File .\scripts\install-windows.ps1
   ```

   This registers a scheduled task `EmmyHenzBot` that runs `docker compose up -d` at every
   logon (Docker's `restart: unless-stopped` then handles crashes), and sets Windows to never
   sleep/hibernate while plugged in. Use `-Mode node` for plain-Node mode (a watchdog loop in
   `scripts/run-bot.ps1` restarts Node if it exits). Skip the power tweak with `-SkipSleepSettings`.
   Remove it anytime with `.\scripts\uninstall-windows.ps1`.

2. **Reconnect logic** — transient network drops no longer kill the session; the bot retries
   forever with backoff and resumes reminders automatically.

Caveat: if the PC is shut down, nothing runs. For true 24/7, run the same Docker image on a VPS
or Railway with a persistent volume at `/app/data`.

## 10. Ban-risk mitigations (built in)

Baileys is an unofficial client — these reduce risk, they don't eliminate it. Use a dedicated
number and keep these defaults:

| Mitigation | What it does |
|---|---|
| Human pacing (`HUMANIZE=1`) | Random 0.4–1.2s delay before each outgoing message, per chat, plus `composing…` → `paused` presence for text replies (looks like typing). |
| Command cooldown (`COOLDOWN_SECONDS=3`) | One command per sender per 3s; floods get a single "slow down" notice, not a reply storm. |
| Broadcast pacing (`BC_MIN_MS`–`BC_MAX_MS`) | `.bc` sleeps a random 3–7s between recipients instead of blasting. |
| Broadcast cap (`BC_MAX_TARGETS=100`) | `.bc` refuses to exceed 100 chats per run — raise deliberately if needed. |
| `markOnlineOnConnect: false` | The bot doesn't sit "online" 24/7 like a human wannabe; presence only during replies. |
| Opt-in automations | `autolike`, `autoview`, `autoreply`, `antidelete` are off per chat until an admin enables them. |
| Logout safety | On "device unlinked" the bot stops instead of hammering reconnects with dead credentials. |

Practical rules that matter more than code: don't message strangers, don't join many groups at
once, keep `.bc` rare, and don't run the bot on your primary number.
