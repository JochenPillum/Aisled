# Changelog

All notable changes to Aisled are listed here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/); version numbers follow
the app's own scheme (`1.01`, `1.02`, `1.02-alpha`, …).

**English** · [Deutsch](#deutsch)

## English

<<<<<<< HEAD
### [1.05] — 2026-12-29 — Neon wave & a day/night toggle that remembers

#### Added

- **Neon wave theme:** the dark night-club look that replaces Terracotta — a deep violet night with glowing magenta, cyan and violet lights. It brings its own palette for all 38 stops: deep saturated chips with bright neon ink, each clearing 4.5:1 contrast. Stop chips and preview badges glow in their own ink colour, primary buttons and the active step use a magenta → violet → cyan light-tube gradient with a soft halo, the Aisled wordmark glows violet, and soft light waves wash over the page. Settings → Theme lists it as **Neon wave** / **Neonwelle** with a glowing violet swatch. A saved Terracotta choice falls back to Light, since that look no longer exists.
- **The day/night toggle remembers both sides:** the sun/moon button in the header now returns to the last look you picked of the other kind — Light → Neon wave → Light → Neon wave, or Garden → Midnight → Garden — instead of always the plain Dark or Light theme. Picking a theme in Settings or importing one from a backup counts too. The last light and dark looks are kept in `aisled:theme-light` and `aisled:theme-dark` (not part of backup files); if none was chosen yet, the toggle falls back to plain Dark or Light.

#### Changed

- **Android app (1.05, versionCode 6):** rebuilt from the same web bundle. Release downloads for this version: `aisled-1.05.apk`, `aisled-server-1.05.zip`, Docker `ghcr.io/jochenpillum/aisled:1.05` (also tagged `:latest`).
- The look list is now Light, Dark, OLED black, Garden, Harbor, Midnight, Espresso and Neon wave (two light looks, three dark looks).
- **Tests:** the suite is now 396 tests in eleven files; the theme tests cover the Neon wave palette (38 stops, contrast, distinct chips), the light/dark round trips of the toggle and bad or blocked theme memory.

#### Good to know

- The glow effects are pure CSS and were checked in the built bundle and the browser preview with the automated tests, but not yet by eye on a real phone.
- Still Android only, still debug-signed; all features from 1.04-beta and earlier are unchanged.

=======
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96
### [1.04-beta] — 2026-12-27 — customer-card apps

#### Added

<<<<<<< HEAD
- **Five new themes with matching stop colours:** Settings → Theme now offers eight looks — the standard **Light**, **Dark** and **OLED black**, plus **Garden** (fresh green light), **Terracotta** (warm clay light), **Harbor** (cool coastal light), **Midnight** (navy dark) and **Espresso** (warm coffee dark). Each themed look brings its own palette for every stop, including the Unsorted bucket: 38 categories with chip and text colours tuned to the theme (each chip clears 4.5:1 contrast, and dark looks use deep jewel tones with light text). Colour-blind mode keeps its colour-safe palette in every theme, custom stop colours still win, and the theme grid in Settings is now two columns with a two-tone swatch per theme. The header sun/moon button still flips between light and dark (every other look returns to light).
- **Hundreds more groceries in the item dictionary (English + German):** about 1,760 new terms across all 25 aisles — more fish, cuts of meat and seafood (`chicken breast`, `Putenfilet`, `Seelachs`), vegetables and fruit (`Brussels sprouts`, `Spaghettikürbis`, `blood orange`), dairy alternatives (`Haferdrink`, `Greek yogurt`), breads and pastries (`rye bread`, `Zimtschnecke`), spices, oils and sauces (`smoked paprika`, `Kokosöl`, `Teriyakisauce`), drinks (`cold brew`, `Mezzomix`), snacks (`Trail mix`, `gebrannte Mandeln`), plus household, drugstore, health, baby, photo, toy, stationery, protein and promotion terms. Phrase fixes (e.g. `sweet potato`, `baby corn`, `lemon sole`, `soda bread`, `duck egg`, `craft beer`, `beef jerky`, `frischer Rosmarin`) make everyday items win over a generic word from an earlier aisle.
- **Customer-card app per store (Android):** at the end of the layout editor a new tick box, *Open a customer-card app when the list is finished*, opens a chooser with the supported loyalty apps installed on the device (Payback, Kaufland, Lidl Plus, REWE, Mein dm, Rossmann, ALDI SÜD, EDEKA, Netto, PENNY, ALDI Nord, Müller, NORMA, Globus, famila, HIT, Marktkauf, BUDNI, denn's, Wasgau, Feneberg). The chosen app is saved with the store (`cardApp` on the layout) and travels with cloud sync and backup files; unticking the box clears it.
- **Finished-list button and prompt:** once every item of a list is ticked off, the finished list offers an **Open <App>** button — in the folded "Finished" line as well as in the open list. Ticking off the last open item also pops up a **Customer Card / Kundenkarte** dialog asking whether to open the chosen app now or not ("Not now").
- **Launcher on the start page:** an **Open a customer-card app** button on the Your Store step lists every supported card app installed on the phone (in the browser: the full catalog, with the same note) and opens the tapped one — handy when you just want the loyalty app without starting a list.
- **Android bridge:** new local Capacitor plugin `CardAppPlugin` (`installed` asks which of the supported packages are on the phone, `open` starts the app's launch intent). `AndroidManifest.xml` declares the 21 packages under `<queries>` so Android 11+ reports them; nothing is shared with the card app.
- **In the browser (Android and iOS):** the chooser and the start-page launcher list all supported apps and note that opening there tries each app's link. The finished-list button, the prompt and the launcher now try to open the app on phones: on Android through an `intent:` URL (the app's launch screen, or Payback's verified `pbmobil://feed` deep link), on iPhone and iPad through the app's custom link where one is known (currently only Payback). When the app doesn't open, a toast suggests opening it from the home screen or using the Aisled Android app.
- **Adding items on the List step:** **Add more items** under a list now opens a small text box right there with the keyboard up and the same **1 item needs a stop** banner and stop chooser as the Items step. Enter adds the item to the list in walking order (Shift+Enter starts a new line) and leaves the box open and empty for the next one; **Done** closes it. The preview logic behind both steps is shared (`src/lib/itemsPreview.ts`, `src/components/ItemPreviewList.tsx`).
- **Tests:** `tests/cardApps.test.ts` checks the app catalog, that the manifest declares exactly the same packages, the data validation (unknown package names are dropped from saved data, sync records and imports), backup copies and the browser launch URLs (Android `intent:` links, iOS only for apps with a known deep link). `tests/itemsPreview.test.ts` covers the shared preview rows. `tests/theme.test.ts` and `tests/groceries.test.ts` cover the eight themes, dark/light classification, the five themed stop palettes (all 38 stops, contrast at least 4.5:1, distinct chips) and a spread of the new English and German items. Suite: 396 tests in eleven files.
=======
- **Customer-card app per store (Android):** at the end of the layout editor a new tick box, *Open a customer-card app when the list is finished*, opens a chooser with the supported loyalty apps installed on the device (Payback, Kaufland, Lidl Plus, REWE, Mein dm, Rossmann, ALDI SÜD, EDEKA, Netto, PENNY, ALDI Nord, Müller, NORMA, Globus, famila). The chosen app is saved with the store (`cardApp` on the layout) and travels with cloud sync and backup files; unticking the box clears it.
- **Finished-list button and prompt:** once every item of a list is ticked off, the finished list offers an **Open <App>** button — in the folded "Finished" line as well as in the open list. Ticking off the last open item also pops up a **Customer Card / Kundenkarte** dialog asking whether to open the chosen app now or not ("Not now").
- **Launcher on the start page:** an **Open a customer-card app** button on the Your Store step lists every supported card app installed on the phone (in the browser: the full catalog, with the same note) and opens the tapped one — handy when you just want the loyalty app without starting a list.
- **Android bridge:** new local Capacitor plugin `CardAppPlugin` (`installed` asks which of the supported packages are on the phone, `open` starts the app's launch intent). `AndroidManifest.xml` declares the 15 packages under `<queries>` so Android 11+ reports them; nothing is shared with the card app.
- **In the browser:** the chooser and the start-page launcher list all supported apps and note that opening only works in the Android app; the finished-list button and the prompt explain this with a toast instead of failing silently.
- **Tests:** `tests/cardApps.test.ts` checks the app catalog, that the manifest declares exactly the same packages, the data validation (unknown package names are dropped from saved data, sync records and imports) and backup copies. Suite: 297 tests in ten files.
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96

#### Changed

- **Android app (1.04-beta, versionCode 5):** rebuilt from the same web bundle; beta build. Release downloads for this version: `aisled-1.04-beta.apk`, `aisled-server-1.04-beta.zip`, Docker `ghcr.io/jochenpillum/aisled:1.04-beta` (also tagged `:latest`).
- **Sync records** carry `cardApp` on each layout; devices on older versions ignore the extra field.

#### Good to know

- Opening third-party card apps and the "installed apps" query are reviewed in code and the web flow is covered by logic tests, but have not been exercised on a real Android device here — try the chooser and the finished-list button on a phone.
- Still Android only, still debug-signed; all features from 1.03-alpha and earlier are unchanged.

### [1.03-alpha] — 2026-12-22 — security scanning & reliability fixes

#### Added

- **Dependency security scanning:** `.github/dependabot.yml` configures weekly Dependabot checks for the npm dependencies of the web app (root `bun.lock`) and the Android project (`mobile/bun.lock`), plus monthly checks for the GitHub Actions used by the workflows. Dependabot alerts report known advisories and update pull requests are opened for security fixes and routine bumps (minor/patch grouped, majors and security updates single) — nothing is merged automatically.
- **`bun run audit`** (root and `mobile/`) runs `bun audit` against the committed lockfile. CI has a new, separate `audit` job: the web app's dependency tree fails on any advisory, the Android build tooling on high and critical ones. Audits never run as part of `dev`, `build` or `test`.
- **`SECURITY.md`** and a new Security section in `README.md` / `README.de.md`: how to report a vulnerability privately through GitHub, what is in scope, supported versions, and how reports and automated findings are handled.

#### Changed

- **Android app (1.03-alpha, versionCode 4):** rebuilt from the same web bundle with the sync fix; alpha build. Release downloads for this version: `aisled-1.03-alpha.apk`, `aisled-server-1.03-alpha.zip`, Docker `ghcr.io/jochenpillum/aisled:1.03-alpha` (also tagged `:latest`).
- **Internal cleanup (no behaviour change):** the seven `localStorage` state/effect pairs in `src/App.tsx` now go through a reusable `useLocalStorage` hook (`src/lib/useLocalStorage.ts`, with a small `writeStoredValue` helper covered by `tests/useLocalStorage.test.ts`). Repeated store/list lookups, item placement checks and the import preparation steps in `App.tsx` were pulled into shared helpers, a dead ternary in the import-error dialog was removed, and `tr` is now memoised with `useCallback`. All data keys, formats, defaults and UI texts are unchanged.

#### Fixed

- **App freezing / ignoring taps after adding a store:** cloud sync reported every single store write to the app, so while a push was still in progress (lists first, layout last) the app briefly saw a list without its layout, emptied its state, and fired a second push that removed the records again. That flipped the screen between the editor and the store picker in a tight loop until the browser gave up. The sync engine now reports one change after the whole push batch has finished; a push that fails before writing anything reports nothing. Covered by a new test in `tests/sync.test.ts`.
- **CI lint no longer trips over nested copies:** the lint and test ignores in `vite.config.ts` now use `**/` prefixes (`**/mobile/**`, `**/aisled-github/**`, `**/aisled-server/**`, `**/dist/**`, `**/.pdtmp*/**`, `**/node_modules/**`), so a nested export or tool folder is skipped wherever it sits. The CI guard now looks for stray `aisled-github`, `source` and `.pdtmp*` folders at any depth and stops with a clear message instead of a confusing missing-module lint error.

### [1.02-alpha] — 2026-12-21 — cloud sync (alpha)

An early alpha of optional cloud sync, plus one important removal: the encrypted backup is gone. Aisled still works completely on the device, exactly as before.

#### Added

- **Cloud sync (optional):** Settings → Cloud sync keeps your stores, stops, lists and items in step across devices through storage you already have — **Nextcloud / ownCloud or any WebDAV server**, or an **S3-compatible bucket** (Amazon S3, Cloudflare R2, Backblaze B2, MinIO). There is no Aisled server in between; the app reads and writes one file (`aisled.zip`) in your storage.
- **Setup and management:** choose WebDAV or S3, fill in the address and login, and press Connect. A status pill shows the state (Synced, Syncing…, Needs attention…). **Sync now** asks for a sync immediately; if the login has expired, **Reconnect** retries with the saved details; **Disconnect** (with an inline confirmation) stops syncing on that device and leaves both your local lists and the file in your storage untouched.
- **How it merges:** the file is a plain zip of small records (one per store, list and item). Connecting on a second device merges both sides field by field, so ticking an item on one phone does not wipe an item added on the other. Deletions of stores, lists and items are carried over too. Which store, list or trip you have open stays device-local, and so do language, theme and accessibility settings.
- **Clear errors, in both languages:** wrong login, unreachable storage (including a missing CORS rule), storage that refuses writes, a file from a different app, a file from a newer Aisled, and a file still holding data from the earlier encrypted setup each get their own plain-language message.
- **Tests:** 21 new logic tests in `tests/sync.test.ts` cover the record mapping, order-independent rebuilds, diffing and removals, the sync engine with a fake store, and a real two-device merge through an in-memory destination. The suite now has 282 tests.

#### Removed

- **Encrypted backup:** the passphrase-protected `.aisled` zip backup (Settings → Encrypted backup) has been removed, together with its passphrase prompt and the app-side binary save helper. Sync files are **not encrypted** — anyone who can open the file in your storage can read the lists; the login itself stays on the device. The existing Backup file (JSON export/import), the text share sheet and **Save .txt** are unchanged.

#### Changed

- **Android app (1.02-alpha, versionCode 3):** rebuilt from the same web bundle; this is an alpha build.
- Release downloads for this version: `aisled-1.02-alpha.apk`, `aisled-server-1.02-alpha.zip`, Docker `ghcr.io/jochenpillum/aisled:1.02-alpha` (also tagged `:latest`).

#### Good to know

- Cloud sync is a **first alpha**. Connecting to a real Nextcloud, WebDAV or S3 account and syncing between two real phones has not been exercised yet — only the merge logic and the storage library were tested automatically, in memory. Try it with a copy of your lists first.
- Browser storage rules apply: a WebDAV/S3 server must allow requests from the page's origin (CORS). The app explains this when a connection fails.
- Google Drive is not supported. There is no passphrase and no end-to-end encryption.
- Still Android only, still debug-signed, and the native share sheet, the Save .txt picker and the hardware back button remain untested on a real device.

### [1.01] — 2026-12-21 — first public release

The first public version of Aisled: a phone-first grocery list that reorders itself to match the way you walk through your store. It ships as a website and a native Android app, is fully usable in English and German, and keeps all data on the device.

#### Added

- **Your Store (Step 1):** a checklist of your stores for today's trip. Tick one or several supermarkets (17 stops) or drugstores (21 stops); any store, including the last ticked one, can be unticked again. While nothing is ticked, Next step, Items and List stay blocked and a note explains why. Add as many stores as you like.
- **Layout editor:** reorder stops by dragging, rename them, change their category, add or remove stops, and give each stop a colour from a 16-colour palette, a free colour picker or the default. Optional stops (Toys, Multimedia, Promotions) can be added with one tap.
- **Items (Step 2):** write items like a note — bullets, numbering and semicolons are fine, and quantities with English or German units (`500 g`, `2 cans`, `1 bunch`, `2 packs`, `2 Stück`, `1 Dose`, `1 Bund`, `1 Packung`) stay together. A live preview shows where every line lands; unknown items wait for a stop pick. Create a list or add another list to the store from the same screen. The unfinished note survives leaving the step or reloading.
- **List (Step 3):** stacked lists in visiting order, colour-coded by stop, with the amount in front of each item. When several ticked stores have items, the first visit asks for the order you'll shop them in. Every list shows its progress and a finished list folds down to a single "Finished" line. Share to a chat app, copy the text, or save it as a `.txt` file.
- **Settings:** Larger view, Colorblind mode, Light / Dark / OLED black themes, picked-up items at the bottom, selective backup export and import (settings, all or specific layouts, custom colours; add or replace on import), and a guarded "Reset everything".
- **Installable web app:** a web manifest with app icons lets the web version be installed from the browser (Chrome/Edge "Install app", iOS "Add to Home Screen") and opened in its own window.
- **Android app (1.01, versionCode 2):** a Capacitor 9 project in `mobile/` wrapping the same web bundle for Android 8.0+.
- **Release downloads:** an Android APK (`aisled-1.01.apk`), a ready-to-run server bundle (`aisled-server-1.01.zip`), a Docker image on the GitHub Container Registry (`ghcr.io/jochenpillum/aisled:1.01` and `:latest`) and — via the GitHub Pages workflow — the web app at `https://jochenpillum.github.io/Aisled/`.
- **Bilingual documentation:** `README.md` (English) and `README.de.md` (German), bilingual release notes, and this changelog.

#### Good to know

- The APK is debug-signed for sideloading and testing; it is not a Play Store build.
- Android only — iOS is not supported.
- The web version has no service worker: an installed web app still loads from the network on a cold start. The Android app works fully offline.
- Not verified on a real device: the native share sheet, the system "save as" picker for `.txt` and backup files, and the hardware back button.

#### License

Copyright © 2026 JochenPillum. Aisled is licensed under the **European Union Public Licence v1.2 (EUPL-1.2)** — see [LICENSE](LICENSE). Aisled is written entirely by AI, directed by JochenPillum.

---

## Deutsch

Alle wichtigen Änderungen an Aisled stehen hier. Das Format folgt
[Keep a Changelog](https://keepachangelog.com/de/1.1.0/); die Versionsnummern
folgen dem eigenen Schema der App (`1.01`, `1.02`, `1.02-alpha`, …).

<<<<<<< HEAD
### [1.05] — 2026-12-29 — Neonwelle & eine Hell/Dunkel-Umschaltung mit Gedächtnis

#### Hinzugefügt

- **Design Neonwelle:** der dunkle Nachtclub-Look, der Terrakotta ersetzt — eine tiefe violette Nacht mit leuchtenden Magenta-, Cyan- und Violett-Lichtern. Er bringt eine eigene Palette für alle 38 Stationen mit: tief gesättigte Chips mit leuchtend heller Neon-Schrift, jeder mit mindestens 4,5:1 Kontrast. Stations-Chips und Vorschau-Badges leuchten in ihrer eigenen Schriftfarbe, Hauptbuttons und der aktive Schritt nutzen einen Magenta → Violett → Cyan-Leuchtröhren-Verlauf mit weichem Schein, die Aisled-Wortmarke leuchtet violett, und sanfte Lichtwellen ziehen über die Seite. Unter Einstellungen → Design heißt es **Neonwelle** / **Neon wave** mit leuchtend violettem Farbtupfer. Eine gespeicherte Terrakotta-Auswahl fällt auf Hell zurück, da dieses Design nicht mehr existiert.
- **Die Hell/Dunkel-Schaltfläche merkt sich beide Seiten:** Die Sonne-/Mond-Schaltfläche oben führt jetzt zu dem Look zurück, den du zuletzt von der anderen Art gewählt hast — Hell → Neonwelle → Hell → Neonwelle oder Garten → Mitternacht → Garten — statt immer zum einfachen dunklen bzw. hellen Design. Ein in den Einstellungen gewähltes oder aus einem Backup importiertes Design zählt ebenfalls. Der zuletzt gewählte helle und dunkle Look stehen in `aisled:theme-light` und `aisled:theme-dark` (nicht Teil von Backup-Dateien); wurde noch keiner gewählt, gilt das einfache dunkle bzw. helle Design.

#### Geändert

- **Android-App (1.05, versionCode 6):** neu gebaut aus demselben Web-Bundle. Release-Dateien dieser Version: `aisled-1.05.apk`, `aisled-server-1.05.zip`, Docker `ghcr.io/jochenpillum/aisled:1.05` (auch als `:latest`).
- Die Liste der Designs ist jetzt Hell, Dunkel, OLED-Schwarz, Garten, Hafen, Mitternacht, Espresso und Neonwelle (zwei helle Looks, drei dunkle Looks).
- **Tests:** Die Suite umfasst jetzt 396 Tests in elf Dateien; die Theme-Tests prüfen die Neonwelle-Palette (38 Stationen, Kontrast, unterschiedliche Chips), die Hell/Dunkel-Rundreisen der Umschaltung und fehlerhaften bzw. blockierten Theme-Speicher.

#### Gut zu wissen

- Die Leuchteffekte sind reines CSS und wurden im gebauten Bundle und in der Browser-Vorschau mit den automatischen Tests geprüft, aber noch nicht mit eigenen Augen auf einem echten Handy.
- Weiterhin nur Android, weiterhin mit Debug-Schlüssel signiert; alle Funktionen aus 1.04-beta und früher sind unverändert.

=======
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96
### [1.04-beta] — 2026-12-27 — Kundenkarten-Apps

#### Hinzugefügt

<<<<<<< HEAD
- **Fünf neue Designs mit passenden Stationsfarben:** Unter Einstellungen → Design gibt es jetzt acht Looks — die bisherigen **Hell**, **Dunkel** und **OLED-Schwarz** sowie **Garten** (frisches Grün, hell), **Terrakotta** (warmer Ton, hell), **Hafen** (kühle Küste, hell), **Mitternacht** (Navy, dunkel) und **Espresso** (warmes Kaffeebraun, dunkel). Jedes Design bringt eine eigene Farbpalette für jede Station mit, inklusive „Nicht zugeordnet“: 38 Kategorien mit Chip- und Textfarben, die zum Design passen (jeder Chip erreicht 4,5:1 Kontrast, dunkle Looks nutzen tiefe Juwelentöne mit heller Schrift). Der Farbenblind-Modus behält in jedem Design seine farbsichere Palette, eigene Stationsfarben gelten weiter, und die Design-Auswahl in den Einstellungen ist jetzt zweispaltig mit zweifarbigem Farbtupfer pro Design. Die Sonne-/Mond-Schaltfläche oben wechselt weiter zwischen Hell und Dunkel (alle anderen Looks führen zurück zu Hell).
- **Hunderte weitere Lebensmittel im Artikel-Wörterbuch (Deutsch + Englisch):** rund 1.760 neue Begriffe in allen 25 Gängen — mehr Fisch, Fleischstücke und Meeresfrüchte (`Putenfilet`, `Seelachs`, `chicken breast`), Gemüse und Obst (`Spaghettikürbis`, `Spitzkohl`, `blood orange`), Milchalternativen (`Haferdrink`, `Greek yogurt`), Brote und Gebäck (`Zimtschnecke`, `rye bread`), Gewürze, Öle und Saucen (`Kokosöl`, `Teriyakisauce`, `smoked paprika`), Getränke (`Mezzomix`, `cold brew`), Snacks (`gebrannte Mandeln`, `Trail mix`) sowie Begriffe für Haushalt, Drogerie, Gesundheit, Baby, Foto, Spielwaren, Schreibwaren, Eiweißprodukte und Aktionsware. Phrasen-Korrekturen (z. B. `süßkartoffel`, `baby corn`, `lemon sole`, `soda bread`, `duck egg`, `craft beer`, `beef jerky`, `frischer rosmarin`) sorgen dafür, dass Alltagsartikel nicht mehr in einem früheren Gang mit allgemeinem Stichwort landen.
- **Kundenkarten-App pro Laden (Android):** Am Ende des Layout-Editors gibt es ein neues Kästchen *Kundenkarten-App öffnen, wenn die Liste fertig ist*. Beim Abhaken öffnet sich eine Auswahl mit den unterstützten Kundenkarten-Apps, die auf dem Gerät installiert sind (Payback, Kaufland, Lidl Plus, REWE, Mein dm, Rossmann, ALDI SÜD, EDEKA, Netto, PENNY, ALDI Nord, Müller, NORMA, Globus, famila, HIT, Marktkauf, BUDNI, denn's, Wasgau, Feneberg). Die gewählte App wird beim Laden gespeichert (`cardApp` am Layout) und wandert mit Cloud-Sync und Backup-Dateien mit; Abwählen des Kästchens löscht die Auswahl.
- **Button auf der fertigen Liste und Rückfrage:** Sobald alle Artikel einer Liste abgehakt sind, bietet die fertige Liste einen Button **<App> öffnen** — sowohl in der eingeklappten „Fertig“-Zeile als auch in der aufgeklappten Liste. Beim Abhaken des letzten offenen Artikels erscheint außerdem ein Dialog **Kundenkarte / Customer Card** mit der Frage, ob die gewählte App jetzt geöffnet werden soll oder nicht („Nicht jetzt“).
- **Launcher auf der Startseite:** Ein Button **Kundenkarten-App öffnen** in Schritt „Dein Laden“ listet alle installierten unterstützten Kundenkarten-Apps (im Browser: der ganze Katalog mit demselben Hinweis) und öffnet die angetippte – praktisch, wenn du nur schnell die Kundenkarten-App brauchst, ohne eine Liste anzulegen.
- **Android-Brücke:** neues lokales Capacitor-Plugin `CardAppPlugin` (`installed` fragt ab, welche der unterstützten Pakete auf dem Handy installiert sind, `open` startet den Start-Intent der App). `AndroidManifest.xml` deklariert die 21 Pakete unter `<queries>`, damit Android 11+ sie meldet; mit der Kundenkarten-App werden keine Daten geteilt.
- **Im Browser (Android und iOS):** Auswahl und Launcher der Startseite zeigen alle unterstützten Apps und weisen darauf hin, dass das Öffnen dort den Link der jeweiligen App versucht. Button auf der fertigen Liste, Rückfrage und Launcher versuchen jetzt, die App auf Handys zu öffnen: auf Android über eine `intent:`-URL (Startbildschirm der App oder Paybacks geprüfter Deep-Link `pbmobil://feed`), auf iPhone und iPad über den eigenen Link der App, sofern einer bekannt ist (derzeit nur Payback). Öffnet sich die App nicht, schlägt ein Toast vor, sie über den Startbildschirm oder die Aisled-Android-App zu öffnen.
- **Artikel in Schritt 3 hinzufügen:** **Weitere Artikel hinzufügen** unter einer Liste öffnet jetzt direkt dort ein kleines Textfeld mit aufgeklappter Tastatur und demselben Hinweis **1 Artikel braucht eine Station** samt Stationsauswahl wie in Schritt 2. Die Eingabetaste fügt den Artikel in Laufrichtung zur Liste hinzu (Umschalt+Eingabe beginnt eine neue Zeile) und lässt das Feld leer für den nächsten offen; **Fertig** schließt es. Die Vorschau-Logik beider Schritte ist gemeinsam (`src/lib/itemsPreview.ts`, `src/components/ItemPreviewList.tsx`).
- **Tests:** `tests/cardApps.test.ts` prüft den App-Katalog, dass das Manifest exakt dieselben Pakete deklariert, die Datenprüfung (unbekannte Paketnamen werden aus gespeicherten Daten, Sync-Datensätzen und Importen entfernt), die Backup-Kopien sowie die Browser-Start-URLs (Android-`intent:`-Links, iOS nur für Apps mit bekanntem Deep-Link). `tests/itemsPreview.test.ts` deckt die gemeinsamen Vorschau-Zeilen ab. `tests/theme.test.ts` und `tests/groceries.test.ts` prüfen die acht Designs, die Einordnung hell/dunkel, die fünf Design-Paletten (alle 38 Stationen, Kontrast mindestens 4,5:1, unterschiedliche Chips) und eine Auswahl der neuen englischen und deutschen Artikel. Gesamt: 396 Tests in elf Dateien.
=======
- **Kundenkarten-App pro Laden (Android):** Am Ende des Layout-Editors gibt es ein neues Kästchen *Kundenkarten-App öffnen, wenn die Liste fertig ist*. Beim Abhaken öffnet sich eine Auswahl mit den unterstützten Kundenkarten-Apps, die auf dem Gerät installiert sind (Payback, Kaufland, Lidl Plus, REWE, Mein dm, Rossmann, ALDI SÜD, EDEKA, Netto, PENNY, ALDI Nord, Müller, NORMA, Globus, famila). Die gewählte App wird beim Laden gespeichert (`cardApp` am Layout) und wandert mit Cloud-Sync und Backup-Dateien mit; Abwählen des Kästchens löscht die Auswahl.
- **Button auf der fertigen Liste und Rückfrage:** Sobald alle Artikel einer Liste abgehakt sind, bietet die fertige Liste einen Button **<App> öffnen** — sowohl in der eingeklappten „Fertig“-Zeile als auch in der aufgeklappten Liste. Beim Abhaken des letzten offenen Artikels erscheint außerdem ein Dialog **Kundenkarte / Customer Card** mit der Frage, ob die gewählte App jetzt geöffnet werden soll oder nicht („Nicht jetzt“).
- **Launcher auf der Startseite:** Ein Button **Kundenkarten-App öffnen** in Schritt „Dein Laden“ listet alle installierten unterstützten Kundenkarten-Apps (im Browser: der ganze Katalog mit demselben Hinweis) und öffnet die angetippte – praktisch, wenn du nur schnell die Kundenkarten-App brauchst, ohne eine Liste anzulegen.
- **Android-Brücke:** neues lokales Capacitor-Plugin `CardAppPlugin` (`installed` fragt ab, welche der unterstützten Pakete auf dem Handy installiert sind, `open` startet den Start-Intent der App). `AndroidManifest.xml` deklariert die 15 Pakete unter `<queries>`, damit Android 11+ sie meldet; mit der Kundenkarten-App werden keine Daten geteilt.
- **Im Browser:** Auswahl und Launcher der Startseite zeigen alle unterstützten Apps und weisen darauf hin, dass das Öffnen nur in der Android-App funktioniert; Button auf der fertigen Liste und Rückfrage erklären das per Toast, statt stillschweigend zu scheitern.
- **Tests:** `tests/cardApps.test.ts` prüft den App-Katalog, dass das Manifest exakt dieselben Pakete deklariert, die Datenprüfung (unbekannte Paketnamen werden aus gespeicherten Daten, Sync-Datensätzen und Importen entfernt) und die Backup-Kopien. Gesamt: 297 Tests in zehn Dateien.
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96

#### Geändert

- **Android-App (1.04-beta, versionCode 5):** neu gebaut aus demselben Web-Bundle; Beta-Build. Release-Dateien dieser Version: `aisled-1.04-beta.apk`, `aisled-server-1.04-beta.zip`, Docker `ghcr.io/jochenpillum/aisled:1.04-beta` (auch als `:latest`).
- **Sync-Datensätze** tragen `cardApp` an jedem Layout; ältere App-Versionen ignorieren das zusätzliche Feld einfach.

#### Gut zu wissen

- Das Öffnen von Kundenkarten-Apps Dritter und die Abfrage der installierten Apps sind im Code geprüft und der Web-Ablauf ist durch Logik-Tests abgedeckt, aber hier nicht auf einem echten Android-Gerät getestet — probiere Auswahl und Button auf der fertigen Liste auf einem Handy aus.
- Weiterhin nur Android, weiterhin mit Debug-Schlüssel signiert; alle Funktionen aus 1.03-alpha und früher sind unverändert.

### [1.03-alpha] — 2026-12-22 — Sicherheitsprüfung & Zuverlässigkeits-Fixes

#### Hinzugefügt

- **Automatische Sicherheitsprüfung der Abhängigkeiten:** `.github/dependabot.yml` richtet wöchentliche Dependabot-Prüfungen für die npm-Abhängigkeiten der Web-App (Wurzel-`bun.lock`) und des Android-Projekts (`mobile/bun.lock`) ein, dazu monatliche Prüfungen der in den Workflows verwendeten GitHub Actions. Dependabot-Warnungen melden bekannte Sicherheitslücken, und für Sicherheitsfixes sowie regelmäßige Versionssprünge werden Pull Requests geöffnet (Minor/Patch gebündelt, Major- und Sicherheitsupdates einzeln) — nichts wird automatisch zusammengeführt.
- **`bun run audit`** (Wurzel und `mobile/`) führt `bun audit` gegen die eingecheckte Lockdatei aus. Die CI hat einen neuen, eigenen `audit`-Job: Die Abhängigkeiten der Web-App lassen den Build bei jeder Meldung fehlschlagen, die Android-Build-Werkzeuge erst bei hohen und kritischen. Die Prüfung läuft nie als Teil von `dev`, `build` oder `test`.
- **`SECURITY.md`** und ein neuer Abschnitt „Sicherheit“ in `README.md` / `README.de.md`: wie man eine Sicherheitslücke privat über GitHub meldet, was dazugehört, welche Versionen unterstützt werden und wie mit Meldungen und automatischen Funden umgegangen wird.

#### Geändert

- **Android-App (1.03-alpha, versionCode 4):** neu gebaut aus demselben Web-Bundle mit dem Sync-Fix; Alpha-Build. Release-Dateien dieser Version: `aisled-1.03-alpha.apk`, `aisled-server-1.03-alpha.zip`, Docker `ghcr.io/jochenpillum/aisled:1.03-alpha` (zusätzlich als `:latest`).
- **Interner Aufräum-Pass (keine Verhaltensänderung):** Die sieben `localStorage`-Paare aus Zustand und Effekt in `src/App.tsx` laufen jetzt über einen wiederverwendbaren Hook `useLocalStorage` (`src/lib/useLocalStorage.ts`, mit dem kleinen Helfer `writeStoredValue`, abgedeckt durch `tests/useLocalStorage.test.ts`). Wiederholte Laden-/Listen-Suchen, die Artikel-Platzierungsprüfung und die Vorbereitungsschritte beim Import in `App.tsx` stecken nun in gemeinsamen Helfern, ein toter Ternary im Importfehler-Dialog wurde entfernt und `tr` wird mit `useCallback` gemerkt. Alle Datenschlüssel, Formate, Standardwerte und Oberflächentexte sind unverändert.

#### Behoben

- **App friert ein / reagiert nach dem Hinzufügen eines Ladens nicht mehr:** Der Cloud-Sync meldete jeden einzelnen Schreibvorgang an die App. Während eines laufenden Pushs (zuerst Listen, zuletzt Layouts) sah die App deshalb kurz eine Liste ohne zugehöriges Layout, leerte ihren Zustand und startete einen zweiten Push, der die Datensätze wieder entfernte. Dadurch wechselte die Anzeige in einer engen Schleife zwischen Editor und Ladenauswahl, bis der Browser aufgab. Die Sync-Engine meldet jetzt erst nach Abschluss des gesamten Pushs eine Änderung; ein Push, der vor dem ersten Schreiben scheitert, meldet nichts. Abgedeckt durch einen neuen Test in `tests/sync.test.ts`.
- **CI-Lint stolpert nicht mehr über verschachtelte Kopien:** Die Ignorier-Muster für Lint und Tests in `vite.config.ts` beginnen jetzt mit `**/` (`**/mobile/**`, `**/aisled-github/**`, `**/aisled-server/**`, `**/dist/**`, `**/.pdtmp*/**`, `**/node_modules/**`), sodass ein verschachtelter Export- oder Werkzeugordner an beliebiger Stelle übersprungen wird. Die CI-Prüfung sucht nun in jeder Tiefe nach überzähligen `aisled-github`-, `source`- und `.pdtmp*`-Ordnern und bricht mit einer klaren Meldung ab statt mit einem verwirrenden Lint-Fehler über ein fehlendes Modul.

### [1.02-alpha] — 2026-12-21 — Cloud-Sync (Alpha)

Eine frühe Alpha mit optionalem Cloud-Sync und einer wichtigen Entfernung: Das verschlüsselte Backup ist weg. Aisled funktioniert weiterhin vollständig auf dem Gerät, genau wie bisher.

#### Hinzugefügt

- **Cloud-Sync (optional):** Einstellungen → Cloud-Sync hält deine Läden, Stationen, Listen und Artikel über Geräte hinweg auf demselben Stand — über einen Speicher, den du schon hast: **Nextcloud / ownCloud oder ein beliebiger WebDAV-Server** oder ein **S3-kompatibler Bucket** (Amazon S3, Cloudflare R2, Backblaze B2, MinIO). Dazwischen liegt kein Aisled-Server; die App liest und schreibt eine Datei (`aisled.zip`) in deinem Speicher.
- **Einrichten und verwalten:** WebDAV oder S3 wählen, Adresse und Zugang eintragen und auf „Verbinden“ tippen. Eine Status-Plakette zeigt den Zustand (Synchronisiert, Synchronisiert…, Aufmerksamkeit nötig…). **Jetzt abgleichen** stößt einen Abgleich sofort an; ist der Zugang abgelaufen, versucht **Neu verbinden** es mit den gespeicherten Daten erneut; **Verbindung trennen** (mit Rückfrage direkt im Dialog) beendet den Abgleich auf diesem Gerät und lässt deine lokalen Listen sowie die Datei in deinem Speicher unangetastet.
- **So wird zusammengeführt:** Die Datei ist ein einfaches Zip aus kleinen Datensätzen (je einem pro Laden, Liste und Artikel). Beim Verbinden eines zweiten Geräts werden beide Seiten Feld für Feld zusammengeführt — ein abgehakter Artikel auf dem einen Handy löscht also keinen neu hinzugefügten Artikel auf dem anderen. Auch das Löschen von Läden, Listen und Artikeln wird übertragen. Welcher Laden, welche Liste oder welcher Einkauf gerade offen ist, bleibt gerätelokal, ebenso Sprache, Design und Bedienungshilfen.
- **Klare Fehlermeldungen in beiden Sprachen:** falscher Zugang, nicht erreichbarer Speicher (auch bei fehlender CORS-Regel), Speicher, der Schreiben verweigert, eine Datei einer anderen App, eine Datei einer neueren Aisled-Version und eine Datei mit Daten aus dem früheren verschlüsselten Setup bekommen jeweils eine eigene verständliche Meldung.
- **Tests:** 21 neue Logik-Tests in `tests/sync.test.ts` decken die Datensatz-Zuordnung, reihenfolge-unabhängiges Wiederherstellen, Abgleich und Löschungen, die Sync-Engine mit einem Fake-Speicher und eine echte Zusammenführung zweier Geräte über ein In-Memory-Ziel ab. Die Suite umfasst jetzt 282 Tests.

#### Entfernt

- **Verschlüsseltes Backup:** Das passwortgeschützte `.aisled`-Zip-Backup (Einstellungen → Verschlüsseltes Backup) wurde entfernt, zusammen mit der Passwortabfrage und dem nativen Helfer zum Speichern von Binärdateien. Sync-Dateien sind **nicht verschlüsselt** — wer die Datei in deinem Speicher öffnen kann, kann die Listen lesen; der Zugang selbst bleibt auf dem Gerät. Die bestehende Backup-Datei (JSON-Export/-Import), die Teilen-Ansicht und **.txt speichern** bleiben unverändert.

#### Geändert

- **Android-App (1.02-alpha, versionCode 3):** neu gebaut aus demselben Web-Bundle; dies ist ein Alpha-Build.
- Release-Dateien dieser Version: `aisled-1.02-alpha.apk`, `aisled-server-1.02-alpha.zip`, Docker `ghcr.io/jochenpillum/aisled:1.02-alpha` (zusätzlich als `:latest`).

#### Gut zu wissen

- Cloud-Sync ist eine **erste Alpha**. Die Verbindung zu einem echten Nextcloud-, WebDAV- oder S3-Konto und der Abgleich zwischen zwei echten Handys wurden noch nicht ausprobiert — automatisch getestet wurden nur die Zusammenführungslogik und die Speicher-Bibliothek, im Arbeitsspeicher. Probiere es zuerst mit einer Kopie deiner Listen aus.
- Es gelten die Regeln des Browsers: Ein WebDAV-/S3-Server muss Anfragen von der Herkunft der Seite erlauben (CORS). Die App erklärt das, wenn eine Verbindung fehlschlägt.
- Google Drive wird nicht unterstützt. Es gibt kein Passwort und keine Ende-zu-Ende-Verschlüsselung.
- Weiterhin nur Android, weiterhin mit Debug-Schlüssel signiert, und die native Teilen-Ansicht, der „.txt speichern“-Dialog und die Hardware-Zurück-Taste sind auf einem echten Gerät weiterhin ungetestet.

### [1.01] — 2026-12-21 — erster öffentlicher Release

Die erste öffentliche Version von Aisled: eine Einkaufsliste fürs Handy, die sich automatisch an die Laufrichtung in deinem Laden anpasst. Sie erscheint als Website und als native Android-App, ist komplett auf Deutsch und Englisch nutzbar und speichert alle Daten auf dem Gerät.

#### Hinzugefügt

- **Dein Laden (Schritt 1):** eine Checkliste deiner Läden für den heutigen Einkauf. Hake einen oder mehrere Supermärkte (17 Stationen) oder Drogeriemärkte (21 Stationen) ab; jeder Laden lässt sich wieder abhaken, auch der zuletzt abgehakte. Solange nichts abgehakt ist, bleiben „Nächster Schritt“, „Artikel“ und „Liste“ gesperrt, und ein Hinweis erklärt warum. Du kannst beliebig viele Läden anlegen.
- **Layout-Editor:** Stationen per Ziehen umsortieren, umbenennen, ihre Kategorie ändern, Stationen hinzufügen oder entfernen und jeder Station eine Farbe geben — aus 16 Farben, mit freiem Farbwähler oder der Standardfarbe. Optionale Stationen (Spielwaren, Multimedia, Aktionsware) kommen per Tipp dazu.
- **Artikel (Schritt 2):** Artikel wie in einer Notiz schreiben — Aufzählungen, Nummerierung und Semikolons sind erlaubt, und Mengen mit deutschen oder englischen Einheiten (`500 g`, `2 Dosen`, `1 Bund`, `1 Packung`, `2 Stück`, `2 cans`, `1 bunch`, `2 packs`) bleiben zusammen. Eine Live-Vorschau zeigt, wo jede Zeile landet; unbekannte Artikel warten auf eine Stationsauswahl. Erstelle eine Liste oder füge dem Laden direkt aus demselben Bildschirm eine weitere Liste hinzu. Die unfertige Notiz bleibt erhalten, wenn du den Schritt verlässt oder neu lädst.
- **Liste (Schritt 3):** gestapelte Listen in Besuchsreihenfolge, farblich nach Station sortiert, mit der Menge vor jedem Artikel. Haben mehrere abgehakte Läden Artikel, fragt der erste Besuch nach der Reihenfolge, in der du sie einkaufst. Jede Liste zeigt ihren Fortschritt, und eine fertige Liste klappt zu einer einzelnen Zeile „Fertig“ zusammen. An eine Chat-App senden, den Text kopieren oder als `.txt`-Datei speichern.
- **Einstellungen:** Größere Ansicht, Farbenblind-Modus, Design Hell / Dunkel / OLED-Schwarz, abgehakte Artikel nach unten, selektiver Backup-Export und -Import (Einstellungen, alle oder bestimmte Layouts, eigene Farben; beim Import hinzufügen oder ersetzen) sowie ein abgesichertes „Alles zurücksetzen“.
- **Installierbare Web-App:** ein Web-Manifest mit App-Symbolen erlaubt es, die Web-Version aus dem Browser zu installieren (Chrome/Edge „App installieren“, iOS „Zum Home-Bildschirm“) und in einem eigenen Fenster zu öffnen.
- **Android-App (1.01, versionCode 2):** ein Capacitor-9-Projekt in `mobile/`, das dasselbe Web-Bundle für Android 8.0+ verpackt.
- **Release-Downloads:** eine Android-APK (`aisled-1.01.apk`), ein sofort startbares Server-Paket (`aisled-server-1.01.zip`), ein Docker-Image in der GitHub Container Registry (`ghcr.io/jochenpillum/aisled:1.01` und `:latest`) und — über den GitHub-Pages-Workflow — die Web-App unter `https://jochenpillum.github.io/Aisled/`.
- **Zweisprachige Dokumentation:** `README.md` (Englisch) und `README.de.md` (Deutsch), zweisprachige Release-Hinweise und dieses Changelog.

#### Gut zu wissen

- Die APK ist mit einem Debug-Schlüssel signiert — zum Sideloaden und Testen; sie ist kein Play-Store-Build.
- Nur Android — iOS wird nicht unterstützt.
- Die Web-Version hat keinen Service Worker: Eine installierte Web-App lädt beim Kaltstart weiterhin aus dem Netz. Die Android-App funktioniert komplett offline.
- Nicht auf einem echten Gerät geprüft: die native Teilen-Ansicht, der System-Dialog „Speichern unter“ für `.txt`- und Backup-Dateien sowie die Hardware-Zurück-Taste.

#### Lizenz

Copyright © 2026 JochenPillum. Aisled ist lizenziert unter der **European Union Public Licence v1.2 (EUPL-1.2)** — siehe [LICENSE](LICENSE). Aisled wird vollständig von KI geschrieben, gelenkt von JochenPillum.
