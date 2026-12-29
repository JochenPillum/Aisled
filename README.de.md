# Aisled

<img src="mobile/assets/icon-only.png" alt="Aisled App-Symbol" width="120" align="right" />

[English](README.md) · **Deutsch**

**Einkaufen entlang deines Wegs.** Aisled ist eine Einkaufsliste fürs Handy, die sich automatisch an die Laufrichtung in deinem Laden anpasst — so gehst du vorwärts, statt doppelt zu laufen.

Trag einmal die Stationen deines Supermarkts oder Drogeriemarkts ein, schreib deine Artikel so auf, wie du sie aussprechen würdest („500 g Quark“, „2 Bratwurst“, „gehackte Tomaten“), und du bekommst eine flache Einkaufsliste in Gehrichtung, farblich nach Station sortiert.

**Download:** In den [neuesten Release](../../releases/latest) liegen die Android-APK, ein sofort startbares Server-Paket und das Docker-Image — siehe [Releases](#releases).

<<<<<<< HEAD
**Neu in 1.05:** Das dunkle Design **Neonwelle** ersetzt Terrakotta — tiefe violette Nacht, leuchtende Stations-Chips, ein Magenta → Violett → Cyan-Verlauf auf Hauptbuttons und aktivem Schritt und eine leuchtende Wortmarke. Die Sonne-/Mond-Schaltfläche oben merkt sich jetzt den zuletzt gewählten hellen und dunklen Look, sodass Hell → Neonwelle → Hell → Neonwelle zu deinen eigenen Auswahlen zurückführt statt zum einfachen dunklen bzw. hellen Design. Einzelheiten in [CHANGELOG.md](CHANGELOG.md).

- Läuft komplett im Browser — kein Konto, kein Server, kein Tracking; alles bleibt auf deinem Gerät.
- Gibt es als Website, die sich aus dem Browser installieren lässt (Web-Manifest und Symbole), **und** als native Android-App ([`mobile/`](mobile/README.md), komplett offline).
- **Kundenkarten-Apps (Android):** wähle die Kundenkarten-App deines Ladens (Payback, REWE, Lidl Plus, dm, …) pro Layout; ist eine Liste fertig, öffnet sie ein Tipp – oder du beantwortest die Rückfrage **Kundenkarte**, die beim Abhaken des letzten Artikels erscheint. **Kundenkarten-App öffnen** auf der Startseite startet jede installierte unterstützte App. Im Browser versuchen die Buttons, die App über ihren Link auf Android und iPhone zu öffnen.
=======
**Neu in 1.04-beta:** Jeder Laden kann jetzt seine Kundenkarten-App öffnen. Am Ende des Layout-Editors wählst du per Kästchen die Kundenkarten-App deines Ladens; ist eine Liste fertig, fragt eine kurze Rückfrage **Kundenkarte**, ob sie geöffnet werden soll, und auf der fertigen Liste bleibt ein Button **<App> öffnen**. Das Öffnen funktioniert in der Android-App; der Browser erklärt, wo es geht. Einzelheiten in [CHANGELOG.md](CHANGELOG.md).

- Läuft komplett im Browser — kein Konto, kein Server, kein Tracking; alles bleibt auf deinem Gerät.
- Gibt es als Website, die sich aus dem Browser installieren lässt (Web-Manifest und Symbole), **und** als native Android-App ([`mobile/`](mobile/README.md), komplett offline).
- **Kundenkarten-Apps (Android):** wähle die Kundenkarten-App deines Ladens (Payback, REWE, Lidl Plus, dm, …) pro Layout; ist eine Liste fertig, öffnet sie ein Tipp – oder du beantwortest die Rückfrage **Kundenkarte**, die beim Abhaken des letzten Artikels erscheint. **Kundenkarten-App öffnen** auf der Startseite startet jede installierte unterstützte App.
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96
- Optionaler **Cloud-Sync (Alpha)**: halte mehrere Geräte über deinen eigenen WebDAV-Server (Nextcloud, ownCloud…) oder einen S3-kompatiblen Bucket auf demselben Stand — standardmäßig aus, kein Aisled-Server dazwischen und **nicht verschlüsselt**.
- Deutsch und Englisch, acht Designs (Hell, Dunkel, OLED-Schwarz, Garten, Hafen, Mitternacht, Espresso, Neonwelle) mit passenden Stationsfarben, Barrierefreiheit und Backup-Dateien, die dir gehören.

> ### Wie dieses Projekt entsteht
>
> **Aisled wird vollständig von KI geschrieben, gelenkt von [JochenPillum](https://github.com/JochenPillum).** Jede Zeile Code, Tests, Styles und Dokumentation in diesem Repository stammt von einem KI-Coding-Agenten. JochenPillum hat die Anforderungen gestellt, die Produktentscheidungen getroffen, die App getestet und die Ergebnisse geprüft — die Richtung und die Verantwortung liegen beim Menschen, das Tippen nicht. Nichts hier wurde von Hand geschrieben; lies den Code bitte mit diesem Wissen und behandle Issues und Pull Requests entsprechend.

## Was die App kann

### 1 · Dein Laden — die Läden für den heutigen Einkauf auswählen

- Beim ersten Start wählst du eine Ladenart: **Supermarkt** (17 Stationen, Obst & Gemüse → Tierbedarf) oder **Drogeriemarkt** (21 Stationen, Make-up → Reisebedarf). Der Layout-Editor öffnet sich einmal, damit du den Laden benennen und die Stationen anordnen kannst.
- Schritt 1 ist eine Checkliste aller deiner Läden. Hake jeden Laden ab, den du heute besuchst — einen oder mehrere. Jeder Laden lässt sich wieder abhaken, auch der letzte abgehakte; solange **nichts abgehakt ist, bleiben „Nächster Schritt“, „Artikel“ und „Liste“ gesperrt**.
- **+ Laden hinzufügen** legt ein weiteres Layout für einen Supermarkt oder Drogeriemarkt an; der Stift in jeder Zeile öffnet den Editor.
- Im **Editor** ordnest du Stationen per Ziehen am Griff neu an (Touch und Maus), benennst sie um, änderst ihre Kategorie, fügst Stationen hinzu oder entfernst sie und legst für jede Station eine Farbe fest — aus einer Palette mit 16 Farben, einem freien Farbwähler oder der Standardfarbe. Optionale Stationen, die diese Ladenart anbietet, aber noch nicht nutzt (z. B. Spielwaren, Multimedia, Aktionsware), erscheinen als Chips zum Antippen.
- Am Ende des Editors öffnet das Kästchen **Kundenkarten-App öffnen, wenn die Liste fertig ist** eine Auswahl mit den unterstützten Kundenkarten-Apps, die auf dem Gerät installiert sind (Android); Abwählen löscht die Auswahl.
- Die Startseite hat einen Button **Kundenkarten-App öffnen**: Er listet alle installierten unterstützten Kundenkarten-Apps und öffnet die angetippte – auch ohne Liste.
- **Listen gehören zu einem Einkauf.** Jeder abgehakte Laden hat seine eigene Liste, und ein Laden kann neben seiner Hauptliste weitere Listen halten (`Liste 2`, `Liste 3`, …). Mehrere Listen gibt es, weil ein Einkauf mehrere Läden umfassen kann — sie sind kein Planer für spätere Einkäufe und nicht zum Aufheben von Listen für später gedacht.

### 2 · Artikel — einfach aufschreiben

- Tippe oder füge Artikel zeilenweise ein, wie in einer Notiz: Aufzählungszeichen, Nummerierung und Semikolons sind erlaubt, und Mengen mit deutschen oder englischen Einheiten bleiben zusammen — zum Beispiel `500 g`, `2 Dosen`, `1 Bund`, `1 Packung`, `2 Stück`, `2 cans`, `1 bunch` oder `2 packs`.
- Eine Live-Vorschau zeigt, wie jede Zeile gelesen wird und bei welcher Station sie landet. Unbekannte Artikel werden mit einer Stationsauswahl markiert, und die Liste wartet, bis jeder Artikel einen Platz hat. Gibt es eine Kategorie in deinem Layout mehrfach, wählst du die passende Station aus.
- Ein Zielfeld zeigt, zu welchem Laden und welcher Liste du gerade hinzufügst; sind mehrere Läden abgehakt, kannst du dort direkt zwischen ihnen wechseln.
- **Liste erstellen** füllt die angezeigte Liste (mit Rückfrage, bevor nicht abgehakte Artikel ersetzt werden). **Liste hinzufügen** macht aus dem Getippten eine neue zusätzliche Liste und lässt das Notizfeld für die nächste offen.
- Deine unfertige Notiz bleibt erhalten, wenn du den Schritt verlässt oder neu lädst; gelöscht wird sie erst, wenn eine Liste daraus erstellt wird oder du auf „Text leeren“ tippst.
- Die Zuordnung funktioniert regelbasiert, mit deutschen und englischen Stichwörtern und Ausnahmen für Wortkombinationen (so landet `pasta sauce` bei Vorrat, `Käsekuchen` bei Backwaren, `Kokosmilch` bei Vorrat und so weiter).

### 3 · Liste — ablaufen und abhaken

- Eine flache Liste in Laufrichtung, farblich nach Station sortiert, mit der Menge vor dem Artikelnamen und der Station darunter.
- Sind mehrere Läden abgehakt, fragt der erste Besuch von Schritt 3 **in welcher Reihenfolge du sie besuchst** (tippe die Läden nacheinander an, dann „Reihenfolge speichern“ — oder behalte die aktuelle Reihenfolge). Die Listen werden dann in dieser Reihenfolge untereinander gestapelt, mit den Nummern 1, 2, 3…
- Jede Liste zeigt ihren eigenen Fortschritt („3 von 7 Artikeln“). Hake Artikel beim Einkaufen ab; **eine fertige Liste klappt zu einer einzelnen Zeile „Fertig“ zusammen** und öffnet sich per Tipp wieder. Hakst du einen Artikel wieder ab, wird die Liste für das nächste Mal wieder normal.
- Artikel bearbeiten oder entfernen, **Weitere Artikel hinzufügen** (öffnet direkt unter der Liste ein Textfeld mit aufgeklappter Tastatur und derselben Stationsauswahl; die Eingabetaste fügt den Artikel in Laufrichtung hinzu), **Liste leeren** (rückgängig machbar) oder nur die abgehakten Artikel entfernen. Eine komplett abgehakte Liste wird beim nächsten Öffnen der App geleert.
- **Liste teilen** öffnet die Teilen-Ansicht: an eine Chat-App senden (System-Teilen), den nummerierten Text kopieren oder als `.txt`-Datei speichern. Sind mehr als eine Liste gefüllt, kannst du per Häkchen auswählen, welche Listen zusammen geteilt werden.
<<<<<<< HEAD
- **Kundenkarten-App, wenn die Liste fertig ist:** Hat der Laden eine Kundenkarten-App gewählt, fragt das Abhaken des letzten offenen Artikels *Kundenkarte — jetzt öffnen?* (oder *Nicht jetzt*), und die fertige Liste behält einen Button **<App> öffnen**. In der Android-App holt das die Kundenkarten-App in den Vordergrund; im Browser auf Android oder iPhone wird der Link der App versucht (für iOS ist bisher nur Paybacks Link bekannt), und eine Meldung sagt Bescheid, wenn das nicht klappt.
=======
- **Kundenkarten-App, wenn die Liste fertig ist:** Hat der Laden eine Kundenkarten-App gewählt, fragt das Abhaken des letzten offenen Artikels *Kundenkarte — jetzt öffnen?* (oder *Nicht jetzt*), und die fertige Liste behält einen Button **<App> öffnen**. In der Android-App holt das die Kundenkarten-App in den Vordergrund; im Browser erklärt eine Meldung, dass das Öffnen nur in der App funktioniert.
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96
- Layout-Änderungen laufen über Schritt 1 (die Schrittleiste oben erreicht jeden Schritt).

### Einstellungen

Öffne das Zahnrad oben rechts:

| Bereich | Inhalt |
|---|---|
| Barrierefreiheit | **Größere Ansicht** (größere Schrift und Bedienelemente), **Farbenblind-Modus** (farbenblindsichere Stationsfarben) |
| Darstellung | Eines von acht Designs: **Hell**, **Dunkel**, **OLED-Schwarz**, **Garten** und **Hafen** (helle Looks) sowie **Mitternacht**, **Espresso** und **Neonwelle** (dunkle Looks, letzteres mit leuchtenden Chips und Akzenten). Jeder Themen-Look gibt jeder Station einen eigenen passenden Chip und Textfarbe |
| Liste | **Abgehakte Artikel nach unten** |
| Cloud-Sync | Status-Plakette und **Cloud-Sync einrichten** / **Cloud-Sync verwalten** — öffnet den Cloud-Sync-Dialog (WebDAV oder S3-kompatibler Speicher, Jetzt abgleichen, Neu verbinden, Verbindung trennen). Standardmäßig aus; Details unter [Cloud-Sync](#cloud-sync-alpha). |
| Backupdatei | **Exportieren** und **Importieren** — du wählst, ob Einstellungen, alle Layouts, nur bestimmte Layouts und eigene Farben enthalten sein sollen. Beim Import von Layouts in vorhandene Daten fragt Aisled, ob sie hinzugefügt oder deine Daten ersetzt werden sollen (das Ersetzen lässt sich über die Meldung rückgängig machen). |
| Zurücksetzen | Roter Bereich **Alles zurücksetzen** mit einer Warnung, die genau auflistet, was gelöscht wird (Läden, Stationen, Farben, Listen, Artikel, abgehakte Läden, gespeicherte Reihenfolge, unfertige Notiz) und was bleibt (Sprache, Design, Barrierefreiheit). |

Die Sonne-/Mond-Schaltfläche oben wechselt zwischen hell und dunkel und führt dabei zu dem Look zurück, den du zuletzt von der anderen Art gewählt hast (z. B. Hell → Neonwelle → Hell → Neonwelle oder Garten → Mitternacht → Garten); wurde noch keiner gewählt, gilt das einfache dunkle bzw. helle Design. Das klappt genauso, nachdem du in den Einstellungen ein Design gewählt hast. **EN | DE** stellt die Sprache überall in der App um. Deutsch und das helle Design sind beim ersten Start voreingestellt, unabhängig von Gerätesprache oder Systemdesign. Eingebaute Stationsnamen werden nur bei der Anzeige übersetzt, ohne deine gespeicherten Daten zu verändern; selbst getippte Namen werden nie übersetzt.

### Cloud-Sync (Alpha)

Cloud-Sync ist optional und erst aktiv, wenn du es einrichtest. Öffne **Einstellungen → Cloud-Sync einrichten** und wähle, wo die Sync-Datei liegen soll:

| Speicherart | Felder | Funktioniert mit |
|---|---|---|
| **WebDAV** | Dateiadresse (URL, endend auf einen Dateinamen wie `…/aisled/aisled.zip`), Benutzername, App-Passwort | Nextcloud, ownCloud, jedem WebDAV-Server |
| **S3** | Endpunkt, Region (`auto` für R2), Bucket, Dateischlüssel, Access-Key-ID, Secret Access Key | Amazon S3, Cloudflare R2, Backblaze B2, MinIO |

- **Eine Datei, kein Server:** Aisled liest und schreibt ein einfaches Zip (`aisled.zip`) in deinem Speicher — es gibt keinen Aisled-Sync-Dienst. Gib auf **jedem Gerät dieselbe Adresse und denselben Zugang** ein, damit sie auf demselben Stand bleiben.
- **Was abgeglichen wird:** deine Läden mit Stationen und Farben, ihre Listen und die Artikel darin. Beim Verbinden eines zweiten Geräts werden beide Seiten Feld für Feld **zusammengeführt**, und das Löschen eines Ladens, einer Liste oder eines Artikels wird auf die anderen Geräte übertragen. Auf dem jeweiligen Gerät bleiben: Sprache, Design und Barrierefreiheit, der geöffnete Laden bzw. die geöffnete Liste, die abgehakten Läden für den heutigen Einkauf und die unfertige Artikel-Notiz.
- **Wann abgeglichen wird:** automatisch nach jeder Änderung, solange die Verbindung besteht, wenn die App wieder in den Vordergrund kommt, und immer wenn du **Jetzt abgleichen** antippst.
- **Gut zu wissen:** Die Sync-Datei ist **nicht verschlüsselt** — wer sie in deinem Speicher öffnen kann, kann deine Listen lesen. Der Zugang zu deinem Speicher bleibt auf dem Gerät und wird nie in die Sync-Datei geschrieben. Der Speicher-Server muss Anfragen aus dem Browser von der Herkunft der Seite erlauben (CORS: `GET`, `PUT`, `HEAD` und der `ETag`-Header bei S3). Google Drive wird nicht unterstützt. Siehe [Datenschutz und deine Daten](#datenschutz-und-deine-daten).
- **Alpha:** Dies ist der erste Release mit Cloud-Sync. Zusammenführungslogik und Speicher-Bibliothek sind durch automatische Tests abgedeckt, eine echte Verbindung zu einem echten Nextcloud-/WebDAV-/S3-Konto und der Abgleich zwischen zwei Handys wurden aber noch nicht ausprobiert — teste zuerst mit einer Kopie deiner Listen.

## Datenschutz und deine Daten

Alles wird lokal gespeichert — im `localStorage` deines Browsers im Web und im eigenen WebView-Speicher der App auf Android. Es gibt kein Konto, keinen Aisled-Server, keine Analyse und keine Netzwerkaufrufe, solange du Cloud-Sync nicht einschaltest. Exportiere eine Backup-Datei, wenn du Daten zwischen Geräten umziehen oder vor dem Löschen der Browserdaten sichern möchtest.

**Wenn du Cloud-Sync einschaltest**, sendet die App deine Läden, Stationen, Listen und Artikel an den von dir eingerichteten WebDAV- oder S3-kompatiblen Speicher — als **einfache, unverschlüsselte Zip-Datei** (`aisled.zip`). Nicht gesendet werden Einstellungen, Einkaufsauswahl, unfertige Notiz und geöffnete Liste. Der Zugang zum Speicher bleibt auf dem Gerät (in der IndexedDB des Browsers neben dem lokalen Cache) und wird nie in die Sync-Datei geschrieben. Ein Trennen beendet den Abgleich auf diesem Gerät; die Datei bleibt in deinem Speicher, bis du sie dort löschst. Irgendwoandershin werden keine Daten gesendet.

| Schlüssel | Inhalt |
|---|---|
| `aisled:v1` | Läden mit Stationen, Listen und Artikeln sowie der aktive Laden und die aktive Liste |
| `aisled:trip` | Welche Läden für diesen Einkauf abgehakt sind und ihre Reihenfolge |
| `aisled:step` | Letzter Schritt (Schritt 3 öffnet direkt, wenn ein Laden abgehakt ist) |
| `aisled:lang` | Sprache der Oberfläche (`en` / `de`) |
| `aisled:theme` | `light`, `dark`, `oled`, `garden`, `harbor`, `midnight`, `espresso` oder `neon` |
| `aisled:theme-light`, `aisled:theme-dark` | zuletzt gewählter heller und dunkler Look für die Sonne-/Mond-Schaltfläche oben |
| `aisled:items-draft` | Die unfertige Notiz aus dem Artikel-Schritt und gewählte Stationen |
| `aisled:settings` | Größere Ansicht, Farbenblind-Modus, abgehakte Artikel nach unten |

Ältere Stände (ein Laden oder eine Liste pro Laden) werden beim Laden automatisch umgewandelt.

## Releases

Jede Version erscheint auf der Seite des [neuesten Releases](../../releases/latest); alle Releases stehen unter [Releases](../../releases). Quellcode-Archive (`.zip` / `.tar.gz`) hängen automatisch an. Was sich in welcher Version geändert hat, steht in [CHANGELOG.md](CHANGELOG.md).

| Release-Datei | Was es ist | Verwendung |
|---|---|---|
<<<<<<< HEAD
| `aisled-<version>.apk` | Die Android-App, mit Debug-Schlüssel signiert (Paket `app.aisled.mobile`, Android 8.0+) — der [neueste Release](../../releases/latest) enthält derzeit `aisled-1.05.apk` | Aufs Handy kopieren, „Unbekannte Apps installieren“ erlauben, installieren. Zum Testen und Sideloaden; kein Upload für den Play Store (siehe [`mobile/README.md`](mobile/README.md) zum Signieren von Release-Builds). |
=======
| `aisled-<version>.apk` | Die Android-App, mit Debug-Schlüssel signiert (Paket `app.aisled.mobile`, Android 8.0+) — der [neueste Release](../../releases/latest) enthält derzeit `aisled-1.04-beta.apk` | Aufs Handy kopieren, „Unbekannte Apps installieren“ erlauben, installieren. Zum Testen und Sideloaden; kein Upload für den Play Store (siehe [`mobile/README.md`](mobile/README.md) zum Signieren von Release-Builds). |
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96
| `aisled-server-<version>.zip` | Die gebaute Web-App zusammen mit `server.mjs` — der sofort startbare Ordner aus `bun run pack` | Auf einem beliebigen Server mit Node.js 24+ oder Bun entpacken und `PORT=8080 node server.mjs` starten |
| Docker-Image `ghcr.io/jochenpillum/aisled:<version>` und `:latest` | Dasselbe Server-Paket als Container-Image in der GitHub Container Registry, lauscht auf Port 3000 | `docker run --rm -p 3000:3000 ghcr.io/jochenpillum/aisled:latest` |

Die Images liegen unter dem GitHub-Konto dieses Repositories, `JochenPillum`. Registry-Namen sind immer klein geschrieben, das Image heißt also `ghcr.io/jochenpillum/aisled`.

## Android-App

Die native Android-App liegt in einem eigenen Capacitor-9-Projekt in [`mobile/`](mobile/README.md) (nur Android — iOS wird nicht unterstützt). Sie verpackt dasselbe Web-Bundle, funktioniert komplett offline und speichert die Daten auf dem Gerät.

<<<<<<< HEAD
- **Version 1.05** — lade `aisled-1.05.apk` aus dem [neuesten Release](../../releases/latest) oder nutze den Debug-Build in `mobile/builds/aisled-debug.apk` (Paket `app.aisled.mobile`, Android 8.0+).
=======
- **Version 1.04-beta** — lade `aisled-1.04-beta.apk` aus dem [neuesten Release](../../releases/latest) oder nutze den Debug-Build in `mobile/builds/aisled-debug.apk` (Paket `app.aisled.mobile`, Android 8.0+).
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96
- Nach Änderungen an der Web-App neu bauen: `cd mobile && bun run apk`.
- Play-Store-Paket: `bun run aab:release` nach dem Anlegen eines privaten Upload-Schlüssels — siehe [`mobile/README.md`](mobile/README.md) für Signierung, Symbole und Versionssprünge.

## Lokal starten

Benötigt [Bun](https://bun.sh) 1.4.5 (in `packageManager` festgelegt) und für den Produktionsserver Node.js 24+ (das Docker-Image nutzt `node:24-alpine`). Node.js brauchst du nur, um den kleinen Server ohne Bun zu starten.

```sh
bun install --frozen-lockfile
bun run dev        # lokaler Entwicklungsserver
bun run build      # Typprüfung + Produktions-Bundle in dist/
bun run start      # dist/ mit server.mjs ausliefern
bun run pack       # bauen + sofort startbaren Ordner aisled-server/ schreiben
```

Prüfungen:

```sh
bun run typecheck  # tsc -b
bun run lint       # vp lint (typgeprüft, prüft auch tests/)
<<<<<<< HEAD
bun run test       # 396 Logik-Tests in tests/
=======
bun run test       # 287 Logik-Tests in tests/
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96
bun run audit      # Sicherheitslücken in bun.lock (auch: cd mobile && bun run audit)
```

## Ins Web bringen

Aisled ist eine statische Website: keine API, keine Datenbank, keine Geheimnisse.

- **Beliebiger Static-Host** — lade den Inhalt von `dist/` hoch (GitHub Pages, Cloudflare Pages, Netlify, nginx, ein Bucket…). Die Asset-Pfade sind relativ (`./assets/…`), deshalb funktioniert es ohne Neubau sowohl unter einer Domain-Wurzel als auch in einem Unterordner wie `https://example.com/aisled/`.
- **GitHub Pages** — das Repository enthält `.github/workflows/pages.yml`, das `dist/` bei jedem Push auf `main` (oder von Hand im Actions-Tab) baut und veröffentlicht. Aktiviere es einmalig unter Settings → Pages → Build and deployment → Source: **GitHub Actions**; die Seite liegt dann unter `https://jochenpillum.github.io/Aisled/` (relative Asset-Pfade, kein Routing einzurichten).
- **Sofort startbarer Ordner** — `bun run pack` schreibt `aisled-server/`: die gebaute Website plus `server.mjs`, einen abhängigkeitsfreien statischen Server (Node.js 24+ oder Bun). Kopiere den Ordner auf einen Server und starte `PORT=8080 node server.mjs` (oder lade `aisled-server-1.04-beta.zip` aus dem [neuesten Release](../../releases/latest)). Er cached gehashte Dateien lange und `index.html` gar nicht.
<<<<<<< HEAD
- **Docker** — mit jedem Release erscheint ein fertiges Image in der GitHub Container Registry: `docker run --rm -p 3000:3000 ghcr.io/jochenpillum/aisled:latest` (oder eine Version festlegen, z. B. `:1.05`). Selbst bauen mit `docker build -t aisled .` — baut mit Bun und liefert `dist/` mit Node.js 24 auf Port 3000 aus.
=======
- **Docker** — mit jedem Release erscheint ein fertiges Image in der GitHub Container Registry: `docker run --rm -p 3000:3000 ghcr.io/jochenpillum/aisled:latest` (oder eine Version festlegen, z. B. `:1.04-beta`). Selbst bauen mit `docker build -t aisled .` — baut mit Bun und liefert `dist/` mit Node.js 24 auf Port 3000 aus.
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96

**Web-Version installieren:** Die Seite bringt ein Web-Manifest (`public/manifest.webmanifest`) und Symbole mit, deshalb bieten Chrome, Edge und Safari an, sie als App in einem eigenen Fenster zu installieren. Es gibt keinen Service Worker — eine installierte Web-App lädt beim Kaltstart also weiterhin aus dem Netz; für Offline-Nutzung nimm die Android-App.

`server.mjs` liest `PORT` (Standard `3000`), `HOST` (Standard `0.0.0.0`) und `AISLED_DIST`. Setze nginx/Caddy oder einen Prozessmanager davor für HTTPS — HTTPS wird empfohlen, damit Teilen und Zwischenablage auf Handys funktionieren. Mit einer strengen CSP braucht die App `default-src 'self'`, `style-src 'self' 'unsafe-inline'` (Artikel- und Stationsfarben sind Inline-Styles), `img-src 'self' data:` und `'unsafe-inline'` für Skripte (das Design-Skript in `index.html`, das vor dem ersten Aufbau läuft) — oder verschiebe dieses Skript in eine gebündelte Datei. Mit Cloud-Sync hinter einer strengen CSP erlaube zusätzlich `connect-src` für den bzw. die WebDAV-/S3-Hosts, mit denen du abgleichst.

## Projektstruktur

```
src/
  App.tsx                 Ablaufzustand, localStorage, Einkaufsauswahl, Handler, Dialoge
  components/
    StepOne.tsx           erster Start, Laden-Checkliste, Editor-Ansicht
    LayoutEditor.tsx      Stationen per Ziehen umsortieren, umbenennen, Farbpalette, optionale Stationen
    CardAppDialog.tsx     Auswahl der Kundenkarten-App, Launcher der Startseite, Rückfrage „Kundenkarte“
    StepTwo.tsx           Notizfeld, Live-Vorschau, Ziel-/Ladenwechsel, Liste erstellen/hinzufügen
    StepThree.tsx         gestapelte Gehlisten, Fortschritt, fertige Listen minimieren, Teilen-Leiste
    QuickAdd.tsx          Textfeld „Artikel hinzufügen“ in Schritt 3 (Tastatur, Stationsauswahl)
    ItemPreviewList.tsx   gemeinsame Vorschau-Zeilen mit Stationsauswahl (beide Schritte)
    OrderDialog.tsx       Dialog „In welcher Reihenfolge besuchst du die Läden?“
    SettingsDialog.tsx    Barrierefreiheit, Design, Liste, Cloud-Sync, Backup und Zurücksetzen
    SyncDialog.tsx        Cloud-Sync-Einrichtung (WebDAV / S3) und Verwaltungsansicht
    BackupDialogs.tsx     Auswahl, was exportiert / importiert wird
    ShareSheet.tsx        Teilen-Ansicht (teilen, kopieren, .txt speichern)
    Dialogs.tsx           Bottom-Sheet-Dialog, Artikel-Editor, Bestätigung, Meldung
    Logo.tsx              Wortbildmarke
  lib/
    groceries.ts          Stationen, Ladenarten, Layouts/Listen, Einlesen, Zuordnung,
                          Laufrichtung, Teilen-Text, Farbpalette, Zieh-Helfer
    trip.ts               abgehakte Läden, Reihenfolge, Reihenfolge-Frage
    backup.ts             Backup-Format, selektiver Export/Import, Zusammenführen/Farben
    sync.ts               Cloud-Sync-Datensätze, Wiederherstellen, Abgleich, Engine, Status-/Fehlertexte
    settings.ts           Einstellungen (größere Ansicht, Farbenblind-Modus, abgehakte nach unten)
    theme.ts              die acht Designs, Hell/Dunkel-Einordnung und Standardwerte
    share.ts              Web Share, Android-Plugin SaveFile, Browser-Download
<<<<<<< HEAD
    cardApps.ts           unterstützte Kundenkarten-Apps, Brücke zum CardApp-Plugin, Browser-Start-URLs
    itemsPreview.ts       Vorschau-Zeilen: automatische Zuordnung, offene Artikel, Kandidaten
=======
    cardApps.ts           unterstützte Kundenkarten-Apps, Brücke zum CardApp-Plugin
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96
    itemsDraft.ts         unfertige Artikel-Notiz
    useLocalStorage.ts    React-Zustand, gespiegelt in localStorage (ein Hook für alle gespeicherten Werte)
    i18n.ts               Kontext für Englisch/Deutsch
  styles/                 base.css (Tokens, Bedienelemente, Dialoge) + app.css (Layout, Schritte)
tests/                    Logik-Tests (vite-plus/test), inkl. sync.test.ts (Cloud-Sync) und cardApps.test.ts (Kundenkarten-Apps + Android-Manifest)
tools/pack-server.mjs     schreibt aisled-server/ (bun run pack)
server.mjs                abhängigkeitsfreier statischer Server
public/                   Favicon, Web-Manifest und App-Symbole (PWA-Installation)
.github/workflows/ci.yml          Typprüfung, Lint, Tests, Build bei jedem Push / PR
.github/workflows/release.yml     erstellt das GitHub-Release für einen v*-Tag und hängt APK + Server-Paket an
.github/workflows/docker.yml      baut das Container-Image und pusht es zu ghcr.io für einen v*-Tag
.github/workflows/pages.yml       veröffentlicht dist/ bei Pushes auf main auf GitHub Pages
.github/dependabot.yml            Dependabot: Abhängigkeitswarnungen + Update-Pull-Requests (Wurzel, mobile/, Actions)
SECURITY.md                       wie man eine Sicherheitslücke meldet und wie damit umgegangen wird
mobile/                   Capacitor-9-Android-Projekt (eigene package.json, siehe eigene README)
aisled-server/            erzeugt von bun run pack (nicht eingecheckt)
```

## Tests

<<<<<<< HEAD
`bun run test` führt 396 Logik-Tests in elf Dateien aus: Einlesen und Zuordnen von Artikeln auf Deutsch und Englisch, Sortierung nach Laufrichtung, Ziehen und Umsortieren, Listenverwaltung, Ladenarten, Einkäufe mit mehreren Läden und Reihenfolge, Backup-Export/Import (inklusive selektiver Backups und Farben), Teilen und Dateinamen, Standardsprache und -design (alle acht Designs, dunkle Looks, die Umschaltung), die fünf Design-Paletten und eine Auswahl des erweiterten deutschen/englischen Artikel-Wörterbuchs, die unfertige Artikel-Notiz, die gemeinsamen Vorschau-Zeilen beider Artikel-Schritte, den localStorage-Hook, den Kundenkarten-App-Katalog (und dass das Android-Manifest dieselben Pakete deklariert, samt Browser-Start-URLs) sowie Cloud-Sync (Datensatz-Zuordnung, Zusammenführen, Löschungen, ein gebündelter Push, der die App nur einmal benachrichtigt, die Sync-Engine und eine echte Zusammenführung zweier Geräte mit der Speicher-Bibliothek im Arbeitsspeicher). Die Oberfläche wird von Hand im Browser und auf einem Android-Gerät geprüft.
=======
`bun run test` führt 297 Logik-Tests in zehn Dateien aus: Einlesen und Zuordnen von Artikeln auf Deutsch und Englisch, Sortierung nach Laufrichtung, Ziehen und Umsortieren, Listenverwaltung, Ladenarten, Einkäufe mit mehreren Läden und Reihenfolge, Backup-Export/Import (inklusive selektiver Backups und Farben), Teilen und Dateinamen, Standardsprache und -design, die unfertige Artikel-Notiz, den localStorage-Hook, den Kundenkarten-App-Katalog (und dass das Android-Manifest dieselben Pakete deklariert) sowie Cloud-Sync (Datensatz-Zuordnung, Zusammenführen, Löschungen, ein gebündelter Push, der die App nur einmal benachrichtigt, die Sync-Engine und eine echte Zusammenführung zweier Geräte mit der Speicher-Bibliothek im Arbeitsspeicher). Die Oberfläche wird von Hand im Browser und auf einem Android-Gerät geprüft.
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96

## Sicherheit

- **Dependabot** ([`.github/dependabot.yml`](.github/dependabot.yml)) beobachtet die npm-Abhängigkeiten der Web-App (Repository-Wurzel) und des Android-Projekts ([`mobile/`](mobile/README.md)) sowie die in den Workflows verwendeten GitHub Actions. GitHub meldet bekannte Sicherheitslücken als Dependabot-Warnungen und öffnet Pull Requests für Sicherheitsupdates und regelmäßige Versionssprünge (Minor/Patch gebündelt; Major- und Sicherheitsupdates einzeln). Nichts wird automatisch zusammengeführt — jeder Abhängigkeits-Pull-Request läuft durch die CI und wird von Hand geprüft.
- **`bun run audit`** führt `bun audit` gegen die eingecheckte `bun.lock` aus und listet bekannte Sicherheitslücken; dasselbe Skript gibt es in `mobile/`. Es ist nie Teil von `dev`, `build` oder `test` — die Prüfung kann die lokale Entwicklung also nicht stören.
- **Die CI** hat einen eigenen `audit`-Job: Die Abhängigkeiten der Web-App lassen den Build bei jeder Meldung fehlschlagen, die Android-Build-Werkzeuge erst bei hohen und kritischen (leichtere Funde dort betreffen reine Entwicklungswerkzeuge und bleiben bei den Dependabot-Warnungen).
- **Eine Sicherheitslücke melden:** Bitte privat — öffne im GitHub-Repository den Reiter **Security** und wähle **Report a vulnerability**. Öffne für eine vermutete Sicherheitslücke bitte kein öffentliches Issue. Was du angeben solltest, was dazugehört und welche Versionen unterstützt werden, steht in [`SECURITY.md`](SECURITY.md).

<<<<<<< HEAD
Meldungen werden bestätigt, gegen den neuesten Release (`1.05`) und den `main`-Zweig geprüft und — sobald es einen sicheren Fix gibt — in einer neuen Version behoben und in [`CHANGELOG.md`](CHANGELOG.md) vermerkt. Eine Antwortzeit wird nicht garantiert, und Fixes werden nicht in ältere Releases zurückportiert.
=======
Meldungen werden bestätigt, gegen den neuesten Release (`1.04-beta`) und den `main`-Zweig geprüft und — sobald es einen sicheren Fix gibt — in einer neuen Version behoben und in [`CHANGELOG.md`](CHANGELOG.md) vermerkt. Eine Antwortzeit wird nicht garantiert, und Fixes werden nicht in ältere Releases zurückportiert.
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96

## Mitwirken

Issues und Pull Requests sind willkommen. Dies ist ein von KI geschriebenes Projekt unter der Leitung von JochenPillum (siehe [Wie dieses Projekt entsteht](#wie-dieses-projekt-entsteht)); KI-gestützte und KI-geschriebene Beiträge sind in Ordnung, solange sie getestet und vom Autor geprüft wurden. Ein paar Grundregeln, die die App konsistent halten:

- Jeder Oberflächentext läuft durch `tr(english, german)` — keine fest eingebauten Zeichenketten.
- Jede Änderung sollte in der Web-App **und** in der Android-App landen (`cd mobile && bun run apk` aktualisiert `mobile/builds/aisled-debug.apk`).
- Nutze die CSS-Custom-Properties in `src/styles/base.css` (die hellen `:root`-Werte, einen gemeinsamen Dunkel-Block für die dunklen Looks und einen Override-Block pro Design); keine Farben fest eintragen. Stationsfarben stehen in `src/lib/groceries.ts` (`SECTION_META`, `SECTION_COLORS_COLORBLIND` und `SECTION_COLORS_BY_THEME`).
- Halte das Handy-Layout frei von horizontalem Scrollen und ergänze Tests für Logikänderungen in `tests/`.
- Nimm sichtbare Änderungen in [`CHANGELOG.md`](CHANGELOG.md) auf.
- Führe vor einem PR `bun run typecheck`, `bun run lint` und `bun run test` aus; die CI macht dasselbe plus `bun run build` und einen Smoke-Test von `server.mjs` auf Node.js 24 (alle Actions im Workflow laufen auf der Node-24-Laufzeit).

## Danksagung

- [selfstore](https://www.npmjs.com/package/selfstore) (MIT-Lizenz) — die Local-First-Speicher- und Sync-Bibliothek hinter Cloud-Sync.
- [Lucide](https://lucide.dev)-Symbole (ISC-Lizenz), [Bricolage Grotesque](https://github.com/ateliertriay/bricolage) und [DM Sans](https://github.com/googlefonts/dm-fonts) (SIL Open Font License), eingebunden über `@fontsource-variable`.

## Lizenz

Copyright © 2026 JochenPillum.

Aisled ist freie und quelloffene Software, lizenziert unter der **European Union Public Licence v1.2 (EUPL-1.2)** — den vollständigen Text findest du in [LICENSE](LICENSE).

Kurz gesagt: Du darfst Aisled nutzen, teilen, verändern und weitergeben (auch kommerziell), solange abgeleitete Werke unter der EUPL oder einer der anderen im Anhang der Lizenz genannten kompatiblen Copyleft-Lizenzen verbreitet werden und Urheber- und Lizenzhinweise erhalten bleiben. Die Software wird ohne Gewährleistung bereitgestellt. Die EUPL ist in allen Amtssprachen der EU auf [eupl.eu](https://eupl.eu) verfügbar.
