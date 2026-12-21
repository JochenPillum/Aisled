# Aisled

<img src="mobile/assets/icon-only.png" alt="Aisled app icon" width="120" align="right" />

**Shop the way you walk.** Aisled is a phone-first grocery list that reorders itself to match the route through your store — so you move forward instead of doubling back.

Map your usual supermarket or drugstore once, write your items the way you'd say them out loud ("500 g Quark", "2 Bratwurst", "chopped tomatoes"), and get one flat shopping list in walking order, colour-coded by aisle.

- Works fully in the browser — no account, no backend, no tracking; everything stays on your device.
- Ships as a website **and** as a native Android app ([`mobile/`](mobile/README.md)).
- English and German, light / dark / OLED black themes, accessibility options, and backup files you own.

> ### How this project is made
>
> **Aisled is written entirely by AI, directed by [JochenPillum](https://github.com/JochenPillum).** Every line of code, tests, styles and documentation in this repository was produced by an AI coding agent. JochenPillum set the requirements, made the product decisions, tested the app and reviewed the results — the direction and responsibility are human, the typing is not. Nothing here was hand-written by a person, so please read the code with that in mind, and treat issues and pull requests accordingly.

## What it does

### 1 · Your Store — pick the stores for today's trip

- On first run, choose a store type: **Supermarkt** (17 stops, Produce → Pet) or **Drogeriemarkt** (21 stops, Make-up → Reisebedarf). The layout editor opens once so you can name the store and arrange its stops.
- Step 1 is a checklist of all your stores. Tick every store you're visiting today — one or several. Any store, including the last ticked one, can be unticked again; while **nothing is ticked, Next step, Items and List stay blocked**.
- **+ Add store** creates another layout for a supermarket or drugstore; the pencil on each row opens the editor.
- The **editor** reorders stops by dragging the grip (touch and mouse), renames stops, changes their category, adds or removes stops, and sets each stop's colour from a palette of 16 colours, a free colour picker, or the default. Optional stops this store type offers but doesn't use yet (e.g. Toys, Multimedia, Aktionsware) appear as chips you can tap to add.
- Each store keeps a **main list plus any number of extra lists** (`List 2`, `List 3`, …), so you can have "Weekend" and "Party" lists for the same store.

### 2 · Items — write it naturally

- Type or paste items one per line, the way you'd write a note: bullets, numbering and semicolons are fine, and German or English units like `Stück`, `Dose`, `Bund`, `Packung`, `Flasche`, `500 g` stay with the quantity.
- A live preview shows how every line is read and which stop it lands at. Unknown items are flagged with a stop chooser, and the list waits until every item has a place. If a category has several stops in your layout, you pick which one.
- A target banner shows which store and list you're adding to; when more than one store is ticked, chips let you switch stores right there.
- **Create list** fills the shown list (asking before replacing unticked items). **Add list** turns what you typed into a new extra list and keeps the note pad open for the next one.
- Your unfinished note survives leaving the step or reloading; it's cleared only when a list is created from it or you press Clear text.
- Classification is rule-based, with English and German keywords and phrase overrides (so `pasta sauce` lands in Pantry, `Käsekuchen` in Bakery, `Kokosmilch` in Pantry, and so on).

### 3 · List — walk it, tick it off

- One flat list in walking order, colour-coded by stop, with the amount in front of the item name and the stop underneath.
- With several stores ticked, the first visit to Step 3 asks **in which order you'll visit them** (tap the stores in turn, then Save order — or keep the current order). Lists are then stacked in that order with step numbers 1, 2, 3…
- Each list shows its own progress ("3 of 7 items"). Tick items off as you shop; **a finished list folds down to a single "Finished" line** and opens again on tap. Unticking an item brings it back to normal for next time.
- Edit or remove items, **Add more items**, **Clear list** (undoable), or clear just the picked-up items. A fully ticked-off list is cleared the next time the app opens.
- **Share list** opens the share sheet: send it to a chat app (system share sheet), copy the numbered text, or save it as a `.txt` file. With more than one filled list, tick boxes let you choose which lists to share together.
- Layout changes go through Step 1 (the header stepper reaches every step).

### Settings

Open the gear in the top right:

| Section | What's there |
|---|---|
| Accessibility | **Larger view** (bigger text and controls), **Colorblind mode** (colour-blind-safe stop colours) |
| Appearance | **Light**, **Dark** or **OLED black** theme |
| List | **Picked-up items at the bottom** |
| Backup file | **Export** and **Import** — choose whether to include settings, all layouts, only specific layouts, and custom colours. Importing layouts into existing data asks whether to add them or replace your data (replacing can be undone from the toast). |
| Reset | Red **Reset everything** section with a warning that lists exactly what gets deleted (stores, stops, colours, lists, items, picked stores, saved order, unfinished note) and what stays (language, theme, accessibility settings). |

The sun/moon button in the header flips between light and dark, and **EN | DE** switches language anywhere in the app. German and the light theme are the defaults on first launch, regardless of the device language or system theme. Built-in stop names are translated on display without rewriting your saved data; names you typed yourself are never translated.

## Privacy and your data

Everything is stored locally — in your browser's `localStorage` on the web, and in the app's own WebView storage on Android. There is no account, server, analytics or network call. Export a backup file if you want to move data between devices or keep it safe before clearing browser data.

| Key | Holds |
|---|---|
| `aisled:v1` | Stores with stops, lists and items, plus the active store/list |
| `aisled:trip` | Which stores are ticked for this trip and their visiting order |
| `aisled:step` | Last step (Step 3 reopens directly when a store is ticked) |
| `aisled:lang` | Interface language (`en` / `de`) |
| `aisled:theme` | `light`, `dark` or `oled` |
| `aisled:items-draft` | The unfinished Items note and stop picks |
| `aisled:settings` | Larger view, colourblind mode, picked-up items at the bottom |

Older saves (single store, or one list per store) are migrated automatically on load.

## Android app

The native Android app lives in its own Capacitor 9 project in [`mobile/`](mobile/README.md) (Android only — iOS is not supported). It wraps the same web bundle, works fully offline, and keeps data on the device.

- Ready-made debug build: `mobile/builds/aisled-debug.apk` (package `app.aisled.mobile`, Android 8.0+).
- Rebuild after web changes: `cd mobile && bun run apk`.
- Play Store bundle: `bun run aab:release` after adding a private upload key — see [`mobile/README.md`](mobile/README.md) for signing, icons and version bumps.

## Run it locally

Requires [Bun](https://bun.sh) 1.4.5 (pinned in `packageManager`). Node 18+ is only needed if you want to run the tiny production server without Bun.

```sh
bun install --frozen-lockfile
bun run dev        # local dev server
bun run build      # type-check + production bundle in dist/
bun run start      # serve dist/ with server.mjs
bun run pack       # build + write the ready-to-run aisled-server/ folder
```

Checks:

```sh
bun run typecheck  # tsc -b
bun run lint       # vp lint (type-aware, also checks tests/)
bun run test       # 261 logic tests in tests/
```

## Put it on the web

Aisled is a static site: no API, no database, no secrets.

- **Any static host** — upload the contents of `dist/` (GitHub Pages, Cloudflare Pages, Netlify, nginx, a bucket…). Asset paths are relative (`./assets/…`), so it works at a domain root or in a subfolder like `https://example.com/aisled/` without rebuilding.
- **GitHub Pages** — run `bun run build`, publish the `dist/` folder (for example with a Pages workflow or the `gh-pages` branch). Nothing else is required; there is no client-side routing to configure.
- **Ready-to-run folder** — `bun run pack` writes `aisled-server/`: the built site plus `server.mjs`, a zero-dependency static server (Node 18+ or Bun). Copy the folder to a server and run `PORT=8080 node server.mjs`. It caches hashed assets long-term and `index.html` not at all.
- **Docker** — `docker build -t aisled . && docker run --rm -p 3000:3000 aisled` (builds with Bun, serves `dist/` with Node on port 3000).

`server.mjs` reads `PORT` (default `3000`), `HOST` (default `0.0.0.0`) and `AISLED_DIST`. Put it behind nginx/Caddy or a process manager for HTTPS — HTTPS is recommended so sharing and clipboard features work on phones. If you set a strict CSP, the app needs `default-src 'self'`, `style-src 'self' 'unsafe-inline'` (item colours are inline styles), `img-src 'self' data:`, and `'unsafe-inline'` for scripts (the pre-paint theme script in `index.html`), or move that script into a bundled file.

## Project structure

```
src/
  App.tsx                 flow state, localStorage, trip selection, handlers, dialogs
  components/
    StepOne.tsx           first run, store checklist, editor view
    LayoutEditor.tsx      stop reordering (drag), renaming, colour palette, optional stops
    StepTwo.tsx           note pad, live preview, target/store switcher, Create/Add list
    StepThree.tsx         stacked walking lists, progress, minimize finished lists, share bar
    OrderDialog.tsx       "in which order will you visit?" dialog
    SettingsDialog.tsx    accessibility, theme, list, backup and reset sections
    BackupDialogs.tsx     choose what to export / import
    ShareSheet.tsx        share sheet (share, copy, save .txt)
    Dialogs.tsx           bottom-sheet modal, item editor, confirm dialog, toast
    Logo.tsx              wordmark
  lib/
    groceries.ts          stops, store types, layouts/lists, parsing, classification,
                          routing, share text, colour palette, drag helpers
    trip.ts               ticked stores, visiting order, order question
    backup.ts             backup format, selective export/import, merge/apply colours
    settings.ts           preferences (larger view, colourblind, picked-up at bottom)
    theme.ts              light / dark / oled theme
    share.ts              Web Share, Android SaveFile plugin, browser download
    itemsDraft.ts         unfinished Items note
    i18n.ts               English/German context
  styles/                 base.css (tokens, controls, modals) + app.css (layout, steps)
tests/                    logic tests (vite-plus/test)
tools/pack-server.mjs     writes aisled-server/ (bun run pack)
server.mjs                zero-dependency static server
mobile/                   Capacitor 9 Android project (own package.json, see its README)
aisled-server/            generated output of bun run pack (not committed)
```

## Tests

`bun run test` runs 261 logic tests across seven files: item parsing and classification in English and German, route ordering, drag reordering, list handling, store types, multi-store trips and visit order, backup export/import (including selective backups and colours), sharing and file naming, language and theme defaults, and the unfinished Items note. UI flows are checked by hand in the browser and on an Android device.

## Contributing

Issues and pull requests are welcome. This is an AI-written project directed by JochenPillum (see [How this project is made](#how-this-project-is-made)); AI-assisted and AI-written contributions are fine as long as they are tested and the author has reviewed them. A few ground rules that keep the app consistent:

- Every piece of interface text goes through `tr(english, german)` — no hard-coded strings.
- Every change should land in both the web app and the Android app (`cd mobile && bun run apk` refreshes `mobile/builds/aisled-debug.apk`).
- Use the CSS custom properties in `src/styles/base.css` (each has a dark and OLED value); don't hard-code colours.
- Keep the phone layout free of horizontal scrolling and add tests for logic changes in `tests/`.
- Run `bun run typecheck`, `bun run lint` and `bun run test` before opening a PR; CI runs the same checks plus `bun run build`.

## License

Copyright © 2026 JochenPillum.

Aisled is free and open-source software, licensed under the **European Union Public Licence v1.2 (EUPL-1.2)** — see [LICENSE](LICENSE) for the full text.

In short: you may use, share, modify and redistribute Aisled (also commercially), provided that derivative works are distributed under the EUPL or one of the other compatible copyleft licences listed in the licence's Appendix, and that the copyright and licence notices are kept. The software is provided without warranty. The EUPL is available in all official EU languages at [eupl.eu](https://eupl.eu).
