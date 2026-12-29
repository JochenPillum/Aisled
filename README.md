# Aisled

<img src="mobile/assets/icon-only.png" alt="Aisled app icon" width="120" align="right" />

**English** · [Deutsch](README.de.md)

**Shop the way you walk.** Aisled is a phone-first grocery list that reorders itself to match the route through your store — so you move forward instead of doubling back.

Map your usual supermarket or drugstore once, write your items the way you'd say them out loud ("500 g Quark", "2 Bratwurst", "chopped tomatoes"), and get one flat shopping list in walking order, colour-coded by aisle.

**Download:** the [latest release](../../releases/latest) has the Android APK, a ready-to-run server bundle and the Docker image — see [Releases](#releases).

<<<<<<< HEAD
**New in 1.05:** the dark **Neon wave** theme replaces Terracotta — deep violet night, glowing stop chips, a magenta → violet → cyan gradient on primary buttons and the active step, and a glowing wordmark. The sun/moon button in the header now remembers the last light look and the last dark look you picked, so Light → Neon wave → Light → Neon wave returns to your own choices instead of the plain Dark or Light theme. Details in [CHANGELOG.md](CHANGELOG.md).

- Works fully in the browser — no account, no backend, no tracking; everything stays on your device.
- Ships as a website that can be installed from the browser (web manifest and icons) **and** as a native Android app ([`mobile/`](mobile/README.md), fully offline).
- **Customer-card apps (Android):** pick your store's loyalty app (Payback, REWE, Lidl Plus, dm, …) per layout; when a list is finished, one tap opens it — or answer the **Customer Card** prompt that appears when you tick off the last item. **Open a customer-card app** on the start page launches any installed supported app. In the browser the buttons try to open the app through its link on Android and iPhone.
=======
**New in 1.04-beta:** each store can now open its customer-card app. At the end of the layout editor a tick box lets you choose the store's loyalty app; when a list is finished, a short **Customer Card** prompt asks whether to open it and an **Open <App>** button stays on the finished list. Opening works in the Android app; the browser explains where it does. Details in [CHANGELOG.md](CHANGELOG.md).

- Works fully in the browser — no account, no backend, no tracking; everything stays on your device.
- Ships as a website that can be installed from the browser (web manifest and icons) **and** as a native Android app ([`mobile/`](mobile/README.md), fully offline).
- **Customer-card apps (Android):** pick your store's loyalty app (Payback, REWE, Lidl Plus, dm, …) per layout; when a list is finished, one tap opens it — or answer the **Customer Card** prompt that appears when you tick off the last item. **Open a customer-card app** on the start page launches any installed supported app.
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96
- Optional **cloud sync (alpha)**: keep several devices in step through your own WebDAV server (Nextcloud, ownCloud…) or S3-compatible bucket — off by default, no Aisled server in between, and **not encrypted**.
- English and German, eight themes (light, dark, OLED black, Garden, Harbor, Midnight, Espresso, Neon wave) with stop colours to match, accessibility options, and backup files you own.

> ### How this project is made
>
> **Aisled is written entirely by AI, directed by [JochenPillum](https://github.com/JochenPillum).** Every line of code, tests, styles and documentation in this repository was produced by an AI coding agent. JochenPillum set the requirements, made the product decisions, tested the app and reviewed the results — the direction and responsibility are human, the typing is not. Nothing here was hand-written by a person, so please read the code with that in mind, and treat issues and pull requests accordingly.

## What it does

### 1 · Your Store — pick the stores for today's trip

- On first run, choose a store type: **Supermarket** (17 stops, Produce → Pet) or **Drugstore** (21 stops, Make-up → Travel essentials). The layout editor opens once so you can name the store and arrange its stops.
- Step 1 is a checklist of all your stores. Tick every store you're visiting today — one or several. Any store, including the last ticked one, can be unticked again; while **nothing is ticked, Next step, Items and List stay blocked**.
- **+ Add store** creates another layout for a supermarket or drugstore; the pencil on each row opens the editor.
- The **editor** reorders stops by dragging the grip (touch and mouse), renames stops, changes their category, adds or removes stops, and sets each stop's colour from a palette of 16 colours, a free colour picker, or the default. Optional stops this store type offers but doesn't use yet (e.g. Toys, Multimedia, Promotions) appear as chips you can tap to add.
- At the end of the editor, the tick box **Open a customer-card app when the list is finished** opens a chooser with the supported loyalty apps installed on the device (Android); untick it to clear the choice.
- The start page has an **Open a customer-card app** button: it lists every installed supported card app and opens the one you tap, without starting a list.
- **Lists belong to one shopping run.** Each ticked store keeps its own list, and a store can hold extra lists besides its main one (`List 2`, `List 3`, …). Multiple lists exist because a single run can cover several stores — they are not a planner for future trips or for saving lists for later.

### 2 · Items — write it naturally

- Type or paste items one per line, the way you'd write a note: bullets, numbering and semicolons are fine, and quantities with English or German units stay together — for example `500 g`, `2 cans`, `1 bunch`, `2 packs`, `2 Stück`, `1 Dose`, `1 Bund` or `1 Packung`.
- A live preview shows how every line is read and which stop it lands at. Unknown items are flagged with a stop chooser, and the list waits until every item has a place. If a category has several stops in your layout, you pick which one.
- A target banner shows which store and list you're adding to; when more than one store is ticked, chips let you switch stores right there.
- **Create list** fills the shown list (asking before replacing unticked items). **Add list** turns what you typed into a new extra list and keeps the note pad open for the next one.
- Your unfinished note survives leaving the step or reloading; it's cleared only when a list is created from it or you press Clear text.
- Classification is rule-based, with English and German keywords and phrase overrides (so `pasta sauce` lands in Pantry, `Käsekuchen` in Bakery, `Kokosmilch` in Pantry, and so on).

### 3 · List — walk it, tick it off

- One flat list in walking order, colour-coded by stop, with the amount in front of the item name and the stop underneath.
- With several stores ticked, the first visit to Step 3 asks **in which order you'll visit them** (tap the stores in turn, then Save order — or keep the current order). Lists are then stacked in that order with step numbers 1, 2, 3…
- Each list shows its own progress ("3 of 7 items"). Tick items off as you shop; **a finished list folds down to a single "Finished" line** and opens again on tap. Unticking an item brings it back to normal for next time.
- Edit or remove items, **Add more items** (opens a text box right under the list with the keyboard up and the same "needs a stop" chooser; Enter adds the item in walking order), **Clear list** (undoable), or clear just the picked-up items. A fully ticked-off list is cleared the next time the app opens.
- **Share list** opens the share sheet: send it to a chat app (system share sheet), copy the numbered text, or save it as a `.txt` file. With more than one filled list, tick boxes let you choose which lists to share together.
<<<<<<< HEAD
- **Customer-card app when finished:** if the store has a card app chosen, ticking off the last open item asks *Customer Card — open it now?* (or *Not now*), and the finished list keeps an **Open <App>** button. In the Android app this brings the loyalty app to the foreground; in a browser on Android or iPhone it tries the app's link (for iOS only Payback's link is known so far) and says so if that doesn't work.
=======
- **Customer-card app when finished:** if the store has a card app chosen, ticking off the last open item asks *Customer Card — open it now?* (or *Not now*), and the finished list keeps an **Open <App>** button. In the Android app this brings the loyalty app to the foreground; in the browser a message explains that opening only works in the app.
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96
- Layout changes go through Step 1 (the header stepper reaches every step).

### Settings

Open the gear in the top right:

| Section | What's there |
|---|---|
| Accessibility | **Larger view** (bigger text and controls), **Colorblind mode** (colour-blind-safe stop colours) |
| Appearance | One of eight themes: **Light**, **Dark**, **OLED black**, **Garden** and **Harbor** (light looks) or **Midnight**, **Espresso** and **Neon wave** (dark looks, the last with glowing chips and accents). Each themed look gives every stop its own matching chip and text colour |
| List | **Picked-up items at the bottom** |
| Cloud sync | Status pill and **Set up cloud sync** / **Manage cloud sync** — opens the Cloud sync dialog (WebDAV or S3-compatible storage, Sync now, Reconnect, Disconnect). Off by default; details under [Cloud sync](#cloud-sync-alpha). |
| Backup file | **Export** and **Import** — choose whether to include settings, all layouts, only specific layouts, and custom colours. Importing layouts into existing data asks whether to add them or replace your data (replacing can be undone from the toast). |
| Reset | Red **Reset everything** section with a warning that lists exactly what gets deleted (stores, stops, colours, lists, items, picked stores, saved order, unfinished note) and what stays (language, theme, accessibility settings). |

The sun/moon button in the header flips between light and dark and returns to the look you picked last of the other kind (e.g. Light → Neon wave → Light → Neon wave, or Garden → Midnight → Garden), falling back to the plain Dark or Light theme if none was chosen yet; it also works the same way after choosing a theme in Settings. **EN | DE** switches language anywhere in the **EN | DE** switches language anywhere in the app. German and the light theme are the defaults on first launch, regardless of the device language or system theme. Built-in stop names are translated on display without rewriting your saved data; names you typed yourself are never translated.

### Cloud sync (alpha)

Cloud sync is optional and off until you set it up. Open **Settings → Set up cloud sync** and pick where the sync file should live:

| Storage type | Fields | Works with |
|---|---|---|
| **WebDAV** | File address (URL, ending in a file name such as `…/aisled/aisled.zip`), username, app password | Nextcloud, ownCloud, any WebDAV server |
| **S3** | Endpoint, region (`auto` for R2), bucket, file key, access key ID, secret access key | Amazon S3, Cloudflare R2, Backblaze B2, MinIO |

- **One file, no server:** Aisled reads and writes a plain zip (`aisled.zip`) in your storage — there is no Aisled sync service. Enter the **same address and login on every device** to keep them in step.
- **What is kept in step:** your stores with their stops and colours, their lists, and the items in them. Connecting a second device **merges** both sides field by field, and deleting a store, list or item carries over to the other devices. What stays on each device: the language, theme and accessibility settings, which store/list is open, the ticked stores for today's trip, and the unfinished Items note.
- **When it syncs:** automatically after every change while connected, when the app returns to the foreground, and whenever you press **Sync now**.
- **Good to know:** the sync file is **not encrypted** — anyone who can open it in your storage can read your lists. Your storage login is kept on the device and never written into the sync file. The storage server must allow browser requests from the page's origin (CORS: `GET`, `PUT`, `HEAD` and the `ETag` header for S3). Google Drive is not supported. See [Privacy and your data](#privacy-and-your-data).
- **Alpha:** this is the first release with cloud sync. The merge logic and storage library are covered by automated tests, but a real connection to a real Nextcloud/WebDAV/S3 account and syncing between two phones have not been tried yet — test with a copy of your lists first.

## Privacy and your data

Everything is stored locally — in your browser's `localStorage` on the web, and in the app's own WebView storage on Android. There is no account, no Aisled server, no analytics, and no network call unless you turn on cloud sync. Export a backup file if you want to move data between devices or keep it safe before clearing browser data.

**If you turn on cloud sync**, the app sends your stores, stops, lists and items to the WebDAV or S3-compatible storage you configured, as a **plain, unencrypted zip file** (`aisled.zip`). It does not send your settings, trip selection, unfinished note or open list. The storage login is kept on the device (in the browser's IndexedDB next to the local cache) and is never written into the sync file. Disconnecting stops syncing on that device; the file stays in your storage until you delete it there. Nothing is sent anywhere else.

| Key | Holds |
|---|---|
| `aisled:v1` | Stores with stops, lists and items, plus the active store/list |
| `aisled:trip` | Which stores are ticked for this trip and their visiting order |
| `aisled:step` | Last step (Step 3 reopens directly when a store is ticked) |
| `aisled:lang` | Interface language (`en` / `de`) |
| `aisled:theme` | `light`, `dark`, `oled`, `garden`, `harbor`, `midnight`, `espresso` or `neon` |
| `aisled:theme-light`, `aisled:theme-dark` | last chosen light look and last chosen dark look, used by the header sun/moon toggle |
| `aisled:items-draft` | The unfinished Items note and stop picks |
| `aisled:settings` | Larger view, colourblind mode, picked-up items at the bottom |

Older saves (single store, or one list per store) are migrated automatically on load.

## Releases

Every version is published on the [latest release page](../../releases/latest); the full list is under [Releases](../../releases). Source code archives (`.zip` / `.tar.gz`) are attached automatically. What changed in each version is listed in [CHANGELOG.md](CHANGELOG.md).

| Release asset | What it is | How to use |
|---|---|---|
<<<<<<< HEAD
| `aisled-<version>.apk` | The Android app, debug-signed (package `app.aisled.mobile`, Android 8.0+) — [latest release](../../releases/latest) currently ships `aisled-1.05.apk` | Copy it to the phone, allow "install unknown apps", install. For testing and sideloading; not a Play Store upload (see [`mobile/README.md`](mobile/README.md) for release signing). |
=======
| `aisled-<version>.apk` | The Android app, debug-signed (package `app.aisled.mobile`, Android 8.0+) — [latest release](../../releases/latest) currently ships `aisled-1.04-beta.apk` | Copy it to the phone, allow "install unknown apps", install. For testing and sideloading; not a Play Store upload (see [`mobile/README.md`](mobile/README.md) for release signing). |
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96
| `aisled-server-<version>.zip` | The built web app together with `server.mjs` — the ready-to-run folder from `bun run pack` | Unzip on any server with Node.js 24+ or Bun and run `PORT=8080 node server.mjs` |
| Docker image `ghcr.io/jochenpillum/aisled:<version>` and `:latest` | The same server bundle as a container image on the GitHub Container Registry, listening on port 3000 | `docker run --rm -p 3000:3000 ghcr.io/jochenpillum/aisled:latest` |

The images live under this repository's GitHub account, `JochenPillum`. Registry names are always lowercase, so the image is `ghcr.io/jochenpillum/aisled`.

## Android app

The native Android app lives in its own Capacitor 9 project in [`mobile/`](mobile/README.md) (Android only — iOS is not supported). It wraps the same web bundle, works fully offline, and keeps data on the device.

<<<<<<< HEAD
- **Version 1.05** — download `aisled-1.05.apk` from the [latest release](../../releases/latest), or use the debug build in `mobile/builds/aisled-debug.apk` (package `app.aisled.mobile`, Android 8.0+).
=======
- **Version 1.04-beta** — download `aisled-1.04-beta.apk` from the [latest release](../../releases/latest), or use the debug build in `mobile/builds/aisled-debug.apk` (package `app.aisled.mobile`, Android 8.0+).
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96
- Rebuild after web changes: `cd mobile && bun run apk`.
- Play Store bundle: `bun run aab:release` after adding a private upload key — see [`mobile/README.md`](mobile/README.md) for signing, icons and version bumps.

## Run it locally

Requires [Bun](https://bun.sh) 1.4.5 (pinned in `packageManager`) and, for the production server, Node.js 24+ (the Docker image uses `node:24-alpine`). Node.js is only needed to run the tiny server without Bun.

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
<<<<<<< HEAD
bun run test       # 396 logic tests in tests/
=======
bun run test       # 287 logic tests in tests/
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96
bun run audit      # dependency advisories for bun.lock (also: cd mobile && bun run audit)
```

## Put it on the web

Aisled is a static site: no API, no database, no secrets.

- **Any static host** — upload the contents of `dist/` (GitHub Pages, Cloudflare Pages, Netlify, nginx, a bucket…). Asset paths are relative (`./assets/…`), so it works at a domain root or in a subfolder like `https://example.com/aisled/` without rebuilding.
- **GitHub Pages** — the repository includes `.github/workflows/pages.yml`, which builds and publishes `dist/` on every push to `main` (or by hand from the Actions tab). Enable it once under Settings → Pages → Build and deployment → Source: **GitHub Actions**; the site is then served at `https://jochenpillum.github.io/Aisled/` (relative asset paths, no routing to configure).
- **Ready-to-run folder** — `bun run pack` writes `aisled-server/`: the built site plus `server.mjs`, a zero-dependency static server (Node.js 24+ or Bun). Copy the folder to a server and run `PORT=8080 node server.mjs` (or download `aisled-server-1.04-beta.zip` from the [latest release](../../releases/latest)). It caches hashed assets long-term and `index.html` not at all.
<<<<<<< HEAD
- **Docker** — a prebuilt image is published to the GitHub Container Registry with every release: `docker run --rm -p 3000:3000 ghcr.io/jochenpillum/aisled:latest` (or pin a version such as `:1.05`). Build it yourself with `docker build -t aisled .` — it builds with Bun and serves `dist/` with Node.js 24 on port 3000.
=======
- **Docker** — a prebuilt image is published to the GitHub Container Registry with every release: `docker run --rm -p 3000:3000 ghcr.io/jochenpillum/aisled:latest` (or pin a version such as `:1.04-beta`). Build it yourself with `docker build -t aisled .` — it builds with Bun and serves `dist/` with Node.js 24 on port 3000.
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96

**Installing the web version:** the site ships a web manifest (`public/manifest.webmanifest`) and icons, so Chrome, Edge and Safari offer to install it as an app in its own window. There is no service worker, so an installed web app still loads from the network on a cold start — for offline use, install the Android app.

`server.mjs` reads `PORT` (default `3000`), `HOST` (default `0.0.0.0`) and `AISLED_DIST`. Put it behind nginx/Caddy or a process manager for HTTPS — HTTPS is recommended so sharing and clipboard features work on phones. If you set a strict CSP, the app needs `default-src 'self'`, `style-src 'self' 'unsafe-inline'` (item colours are inline styles), `img-src 'self' data:`, and `'unsafe-inline'` for scripts (the pre-paint theme script in `index.html`), or move that script into a bundled file. If you use cloud sync behind a strict CSP, also allow `connect-src` for the WebDAV/S3 host(s) you sync with.

## Project structure

```
src/
  App.tsx                 flow state, localStorage, trip selection, handlers, dialogs
  components/
    StepOne.tsx           first run, store checklist, editor view
    LayoutEditor.tsx      stop reordering (drag), renaming, colour palette, optional stops
    CardAppDialog.tsx     customer-card app chooser, start-page launcher, "Customer Card" prompt
    StepTwo.tsx           note pad, live preview, target/store switcher, Create/Add list
    StepThree.tsx         stacked walking lists, progress, minimize finished lists, share bar
    QuickAdd.tsx          inline "Add an item" box on the List step (keyboard, stop chooser)
    ItemPreviewList.tsx   shared preview rows with the "needs a stop" chooser (both steps)
    OrderDialog.tsx       "in which order will you visit?" dialog
    SettingsDialog.tsx    accessibility, theme, list, cloud sync, backup and reset sections
    SyncDialog.tsx        cloud sync setup (WebDAV / S3) and manage view
    BackupDialogs.tsx     choose what to export / import
    ShareSheet.tsx        share sheet (share, copy, save .txt)
    Dialogs.tsx           bottom-sheet modal, item editor, confirm dialog, toast
    Logo.tsx              wordmark
  lib/
    groceries.ts          stops, store types, layouts/lists, parsing, classification,
                          routing, share text, colour palette, drag helpers
    trip.ts               ticked stores, visiting order, order question
    backup.ts             backup format, selective export/import, merge/apply colours
    sync.ts               cloud sync records, rebuild, diff, engine, status/error wording
    settings.ts           preferences (larger view, colourblind, picked-up at bottom)
    theme.ts              the eight themes, dark/light classification and defaults
    share.ts              Web Share, Android SaveFile plugin, browser download
<<<<<<< HEAD
    cardApps.ts           supported customer-card apps, CardApp plugin bridge, browser launch URLs
    itemsPreview.ts       preview rows: automatic stop match, open items, candidates
=======
    cardApps.ts           supported customer-card apps, CardApp plugin bridge
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96
    itemsDraft.ts         unfinished Items note
    useLocalStorage.ts    React state mirrored to localStorage (one hook for all stored values)
    i18n.ts               English/German context
  styles/                 base.css (tokens, controls, modals) + app.css (layout, steps)
tests/                    logic tests (vite-plus/test), incl. sync.test.ts (cloud sync) and cardApps.test.ts (card apps + Android manifest)
tools/pack-server.mjs     writes aisled-server/ (bun run pack)
server.mjs                zero-dependency static server
public/                   favicon, web manifest and app icons (PWA install)
.github/workflows/ci.yml          typecheck, lint, test, build on every push / PR
.github/workflows/release.yml     creates the GitHub release for a v* tag and attaches the APK + server bundle
.github/workflows/docker.yml      builds the container image and pushes it to ghcr.io for a v* tag
.github/workflows/pages.yml       publishes dist/ to GitHub Pages on pushes to main
.github/dependabot.yml            Dependabot: dependency alerts + update pull requests (root, mobile/, actions)
SECURITY.md                       how to report a vulnerability and how reports are handled
mobile/                   Capacitor 9 Android project (own package.json, see its README)
aisled-server/            generated output of bun run pack (not committed)
```

## Tests

<<<<<<< HEAD
`bun run test` runs 396 logic tests across eleven files: item parsing and classification in English and German, route ordering, drag reordering, list handling, store types, multi-store trips and visit order, backup export/import (including selective backups and colours), sharing and file naming, language and theme defaults (all eight themes, dark looks, the toggle), the five themed stop palettes and a spread of the expanded English/German item dictionary, the unfinished Items note, the preview rows shared by both item steps, the localStorage hook, the customer-card app catalog (and that the Android manifest declares the same packages, plus the browser launch URLs), and cloud sync (record mapping, merges, removals, a batched push that notifies the app only once, the sync engine and a real two-device merge with the storage library, in memory). UI flows are checked by hand in the browser and on an Android device.
=======
`bun run test` runs 297 logic tests across ten files: item parsing and classification in English and German, route ordering, drag reordering, list handling, store types, multi-store trips and visit order, backup export/import (including selective backups and colours), sharing and file naming, language and theme defaults, the unfinished Items note, the localStorage hook, the customer-card app catalog (and that the Android manifest declares the same packages), and cloud sync (record mapping, merges, removals, a batched push that notifies the app only once, the sync engine and a real two-device merge with the storage library, in memory). UI flows are checked by hand in the browser and on an Android device.
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96

## Security

- **Dependabot** ([`.github/dependabot.yml`](.github/dependabot.yml)) watches the npm dependencies of the web app (repository root) and of the Android project ([`mobile/`](mobile/README.md)), plus the GitHub Actions used by the workflows. GitHub raises Dependabot alerts for known advisories and opens pull requests for security updates and routine version bumps (grouped by minor/patch; majors and security fixes come one at a time). Nothing is merged automatically — every dependency pull request runs through CI and is reviewed by hand.
- **`bun run audit`** runs `bun audit` against the committed `bun.lock` and lists known advisories; the same script exists in `mobile/`. It is never part of `dev`, `build` or `test`, so auditing cannot break local development.
- **CI** has a separate `audit` job: the web app's dependency tree fails the build on any advisory, the Android build tooling on high and critical ones (lower-severity findings there are dev-only tools and stay with Dependabot alerts).
- **Reporting a vulnerability:** please report privately — open the repository's **Security** tab on GitHub and choose **Report a vulnerability**. Do not open a public issue for a suspected vulnerability. See [`SECURITY.md`](SECURITY.md) for what to include, what is in scope, and the supported versions.

<<<<<<< HEAD
Vulnerability reports are acknowledged, checked against the latest release (`1.05`) and the `main` branch, and fixed in a new release with a note in [`CHANGELOG.md`](CHANGELOG.md) when a safe fix exists. There is no guaranteed response time, and fixes are not backported to older releases.
=======
Vulnerability reports are acknowledged, checked against the latest release (`1.04-beta`) and the `main` branch, and fixed in a new release with a note in [`CHANGELOG.md`](CHANGELOG.md) when a safe fix exists. There is no guaranteed response time, and fixes are not backported to older releases.
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96

## Contributing

Issues and pull requests are welcome. This is an AI-written project directed by JochenPillum (see [How this project is made](#how-this-project-is-made)); AI-assisted and AI-written contributions are fine as long as they are tested and the author has reviewed them. A few ground rules that keep the app consistent:

- Every piece of interface text goes through `tr(english, german)` — no hard-coded strings.
- Every change should land in both the web app and the Android app (`cd mobile && bun run apk` refreshes `mobile/builds/aisled-debug.apk`).
- Use the CSS custom properties in `src/styles/base.css` (the light `:root` values, a shared dark block for the dark looks and one override block per theme); don't hard-code colours. Stop colours live in `src/lib/groceries.ts` (`SECTION_META`, `SECTION_COLORS_COLORBLIND` and `SECTION_COLORS_BY_THEME`).
- Keep the phone layout free of horizontal scrolling and add tests for logic changes in `tests/`.
- Add user-visible changes to [`CHANGELOG.md`](CHANGELOG.md).
- Run `bun run typecheck`, `bun run lint` and `bun run test` before opening a PR; CI runs the same checks plus `bun run build` and a smoke test of `server.mjs` on Node.js 24 (all workflow actions use the Node 24 runtime).

## Credits

- [selfstore](https://www.npmjs.com/package/selfstore) (MIT licence) — the local-first storage and sync library behind cloud sync.
- [Lucide](https://lucide.dev) icons (ISC licence), [Bricolage Grotesque](https://github.com/ateliertriay/bricolage) and [DM Sans](https://github.com/googlefonts/dm-fonts) (SIL Open Font License), bundled through `@fontsource-variable`.

## License

Copyright © 2026 JochenPillum.

Aisled is free and open-source software, licensed under the **European Union Public Licence v1.2 (EUPL-1.2)** — see [LICENSE](LICENSE) for the full text.

In short: you may use, share, modify and redistribute Aisled (also commercially), provided that derivative works are distributed under the EUPL or one of the other compatible copyleft licences listed in the licence's Appendix, and that the copyright and licence notices are kept. The software is provided without warranty. The EUPL is available in all official EU languages at [eupl.eu](https://eupl.eu).
