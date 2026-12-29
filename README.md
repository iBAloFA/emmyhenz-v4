# EmmyHenz V4 — Smart Update

A polished, interactive announcement site for the **EmmyHenz V4 Smart Update** — the WhatsApp bot with 72 commands, HD downloads, 1 GB files on Premium, and built-in AI tools.

Live site: **https://ibalofa.github.io/emmyhenz-v4/**

## Highlights

- **Command explorer** — 72 commands across 7 categories (`Downloader`, `AI`, `Media`, `Group Admin`, `Automation`, `Security & Owner`, `Utility`). Search, filter, and tap any card to copy the command.
- **Live chat** — chat with EmmyHenz V4 right on the page. It runs in the browser and talks to real, public services:
  - `.ai`, `.summary`, `.code` — real AI answers
  - `.imagine` — real generated images
  - `.weather <city>` — live forecasts (Open-Meteo, no API key)
  - `.translate <lang> <text>` — live translation (MyMemory)
  - `.ip [query]` — live IP / hostname lookup (ipwho.is)
  - `.qr <text>` — real scannable QR code (qrserver.com)
  - `.screenshot <url>` — live page screenshot (Microlink)
  - `.voice <text>` — speaks out loud via the browser's speech synthesis
  - `.pollvote` — interactive polls you can vote in
  - `.remind` / `.schedule` — timers that message you back in chat
  - `.vcf`, `.password`, `.shorten`, `.calc` and the rest of the bot command set — fully working
  - toggles like `.antichannelfwd on/off` persist in `localStorage`
  - `.shorten` links use an on-site redirect (`#/go/<token>`) that forwards to the original URL
  - `.translate` requires an internet connection for live results; the chat requires a connection for any networked command.
- **Command palette** — press `Ctrl/Cmd + K` anywhere to search commands and sections, then copy or jump. Press `/` to focus the explorer search.
- **What's new** — the two new commands (`.download`, `.antichannelfwd`), the eleven fixed/improved items (`.vv | .vv2`, `.tiktok`, `.instagram`, `.facebook`, `.video`, `.fwd`, `.password`, `.sudo`, `.antigroupstatus`, `.chreact`, `.pollvote`) and the "Also new" upgrades.
- **Plans comparison** — Free, Premium and Lifetime columns (feature comparison only, no prices).
- **Copy broadcast** — copies the original WhatsApp-formatted update text for sharing.
- **Share & connect** — one-tap share to WhatsApp, Telegram, X and Facebook, copy-link, native mobile share sheet, a scan-to-open QR code, and a floating "Chat" button that jumps to the live chat from anywhere on the page.
- **WhatsApp funnel (configurable)** — set `CONFIG.botWhatsApp` in `app.js` and every chat reply gains a "Send the same in WhatsApp" deep link plus a WhatsApp button in the chat header; leave it empty and the buttons fall back to page-share. Optional `CONFIG.socials` URLs render follow links.
- **Dark / light theme** with persistence, scroll-spy navigation, reveal animations, and a responsive layout down to small phones.
- **PWA-ready** — web manifest, service worker offline caching, icons, social share card (`assets/og.png`), `404.html`, `robots.txt` and `sitemap.xml`.

## Tech

Zero build step. Plain HTML, CSS and JavaScript (one `app.js` IIFE), with Google Fonts (Sora, Inter, JetBrains Mono). All paths are relative so the site works from a GitHub Pages project subpath.

```
index.html            Markup, inline SVG icon sprite, sections, SEO/OG meta
styles.css            Design tokens, dark/light themes, components, responsive rules
app.js                Command data, explorer, live chat engine, palette, theme, PWA
sw.js                 Service worker (cache-first assets, network-first navigation)
manifest.webmanifest  PWA manifest
404.html              Branded not-found page
assets/               favicon.svg, icon-192.png, icon-512.png, og.png
```

## Local preview

```bash
python -m http.server 8765
# open http://127.0.0.1:8765/
```

## Customizing commands

All command metadata lives in the `COMMANDS` array near the top of `app.js`:

```js
{ c: '.tiktok', cat: 'downloader', s: 'fixed', d: 'Short description', u: '.tiktok <link>' }
```

`cat` maps to `CATS`; `s` is an optional status badge (`new`, `fixed`, `improved`, `premium`). Chat replies are handled in the `DEMO` handler map further down the file (handlers may be `async` for networked commands). Command toggles live in `TOGGLES` and persist to `localStorage`.

## Connecting your own WhatsApp / socials

The `CONFIG` block at the top of `app.js` is the re-branding surface:

```js
var CONFIG = {
  botWhatsApp: '',            // e.g. '2348012345678' — enables wa.me deep links
  socials: { x: '', facebook: '', telegram: '', instagram: '' },
  shareText: '…'              // text used by every share button and QR target
};
```

With `botWhatsApp` set, the chat header shows a WhatsApp button (opens `.menu` pre-filled) and each bot reply shows "Send the same in WhatsApp". Without it, the same buttons share the page link instead — nothing looks broken.

## Deploying

The repo is published with GitHub Pages from the `main` branch root. Push to `main` and the live site updates automatically. Bump `CACHE` in `sw.js` when shipping asset changes so returning visitors get the new files.

## Disclaimer

EmmyHenz is an independent bot and is not affiliated with or endorsed by WhatsApp or Meta. Live chat replies are produced in your browser; networked commands call third-party public APIs directly.
