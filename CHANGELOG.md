# Changelog

All notable changes to Aisled are listed here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/); version numbers follow
the app's own scheme (`1.01`, `1.02`, `1.02-alpha`, …).

**English** · [Deutsch](#deutsch)

## English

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
