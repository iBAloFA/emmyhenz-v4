# EmmyHenz V4 — Smart Update

A polished, interactive announcement site for the **EmmyHenz V4 Smart Update** — the WhatsApp bot with 72 commands, HD downloads, 1 GB files on Premium, and built-in AI tools.

Live site: **https://ibaloofa.github.io/emmyhenz-v4/**

## Highlights

- **Command explorer** — 72 commands across 7 categories (`Downloader`, `AI`, `Media`, `Group Admin`, `Automation`, `Security & Owner`, `Utility`). Search, filter, and tap any card to copy the command.
- **Live demo chat** — a browser-only simulation of the bot. Type `.menu`, `.tiktok <link>`, `.calc (12 + 8) * 3`, `.password 20`, `.pollvote …`, `.ai …`, `.translate …` and dozens more. Nothing leaves the page.
- **Command palette** — press `Ctrl/Cmd + K` anywhere to search commands and sections, then copy or jump. Press `/` to focus the explorer search.
- **What's new** — the two new commands (`.download`, `.antichannelfwd`), the eleven fixed/improved items (`.vv | .vv2`, `.tiktok`, `.instagram`, `.facebook`, `.video`, `.fwd`, `.password`, `.sudo`, `.antigroupstatus`, `.chreact`, `.pollvote`) and the "Also new" upgrades.
- **Plans comparison** — Free, Premium and Lifetime columns (feature comparison only; pricing lives on the official site).
- **Copy broadcast** — copies the original WhatsApp-formatted update text for sharing.
- **Dark / light theme** with persistence, scroll-spy navigation, reveal animations, and a responsive layout down to small phones.
- **PWA-ready** — web manifest, service worker offline caching, icons, social share card (`assets/og.png`), `404.html`, `robots.txt` and `sitemap.xml`.

## Tech

Zero build step. Plain HTML, CSS and JavaScript (one `app.js` IIFE), with Google Fonts (Sora, Inter, JetBrains Mono). All paths are relative so the site works from a GitHub Pages project subpath.

```
index.html            Markup, inline SVG icon sprite, sections, SEO/OG meta
styles.css            Design tokens, dark/light themes, components, responsive rules
app.js                Command data, explorer, demo chat engine, palette, theme, PWA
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

`cat` maps to `CATS`; `s` is an optional status badge (`new`, `fixed`, `improved`, `premium`). Demo replies are handled in the `DEMO` object further down the file.

## Deploying

The repo is published with GitHub Pages from the `main` branch root. Push to `main` and the live site updates automatically.

## Disclaimer

EmmyHenz is an independent bot and is not affiliated with or endorsed by WhatsApp or Meta. Demo responses on this site are simulated in the browser.
