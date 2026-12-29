# Aisled for Android

This folder wraps the web app from the project root (`../dist`) into a native
Android app with [Capacitor 9](https://capacitorjs.com). It is a **separate project**:
its own `package.json`, its own dependencies and its own native projects. The
web app in the root folder is unchanged and does not know this folder exists.

| | |
|---|---|
| App name | **Aisled** |
| App ID | `app.aisled.mobile` |
<<<<<<< HEAD
| Version | `1.05` (versionCode 6) |
=======
| Version | `1.04-beta` (versionCode 5) |
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96
| Android | minSdk 26 (Android 8.0), target/compile SDK 37 |
| Network | only for optional cloud sync (off by default) to the WebDAV/S3 storage you configure — otherwise the whole app, fonts and your saved list live on the device |

```
mobile/
  package.json            Capacitor deps + scripts (sync, apk, aab)
  capacitor.config.ts     appId, appName, webDir, background colours
  assets/                 brand source images (icon, adaptive layers, splash light/dark)
  www/                    generated: copy of ../dist (the web bundle that gets packaged)
  android/                Android Studio / Gradle project
<<<<<<< HEAD
  builds/                 build output: aisled-debug.apk (v1.05), aisled-release.apk, aisled-release.aab
=======
  builds/                 build output: aisled-debug.apk (v1.04-beta), aisled-release.apk, aisled-release.aab
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96
  tools/
    sync-mobile-web.mjs   copies ../dist → www (checks relative asset paths)
    make-assets.mjs       draws assets/*.png with sharp
    android-build.sh      fetches JDK 21 + Android SDK into ~/.cache/freecode-deps (Linux) and runs Gradle
    copy-apk.mjs          puts Gradle output into builds/ under a stable name
```

## 1. Refresh the web bundle

Whenever the web app changes, build it in the project root and copy it in:

```sh
cd .. && bun run build && cd mobile
bun run sync        # = sync:web + cap sync android (same as sync:android)
```

`sync:web` wipes `www/` and copies `../dist` into it; `cap sync android` then
copies it into `android/.../assets/public` and updates the native plugin lists.
`bun run apk` does that and builds the APK for you.

## 2. Android

### Ready-made APK

GitHub release: the [latest release](../../../releases/latest) carries
<<<<<<< HEAD
`aisled-1.05.apk` (same build as `builds/aisled-debug.apk`), named
`aisled-<version>.apk` for each version.

`builds/aisled-debug.apk` is a debug-signed, installable build of the current
web app (version 1.05). GitHub release assets are named `aisled-<version>.apk`
(for example `aisled-1.05.apk`). Copy it to a phone and open it (allow
=======
`aisled-1.04-beta.apk` (same build as `builds/aisled-debug.apk`), named
`aisled-<version>.apk` for each version.

`builds/aisled-debug.apk` is a debug-signed, installable build of the current
web app (version 1.04-beta). GitHub release assets are named `aisled-<version>.apk`
(for example `aisled-1.04-beta.apk`). Copy it to a phone and open it (allow
>>>>>>> 9a1d9eaf888fb1214b41f4b11b8f58f5818efa96
"install unknown apps"), or:

```sh
adb install -r mobile/builds/aisled-debug.apk
```

### Build it yourself

```sh
cd mobile
bun install            # first time only
bun run apk            # sync + Gradle assembleDebug + copy to builds/aisled-debug.apk
```

Requirements: JDK 21+ and the Android SDK (platform 37, build-tools 37.0.0) —
Android Studio installs both. On this Linux workspace no Android Studio exists,
so `tools/android-build.sh` downloads a pinned JDK 21 (Temurin) and the SDK
packages once into `~/.cache/freecode-deps` (outside the project) and reuses
them afterwards. In this workspace IPv4 egress is blocked, so the script sets
`-Djava.net.preferIPv6Addresses=true` for Java when there is no IPv4 default
route; on a normal machine it leaves Java networking alone.

`bun run open:android` opens the project in Android Studio (run on a device or
emulator with the ▶ button).

### Release builds (Play Store)

1. Create an upload key once (keep the `.jks` file and passwords private —
   `android/.gitignore` already excludes them):

   ```sh
   keytool -genkeypair -v -keystore mobile/android/aisled-release.jks \
     -alias aisled -keyalg RSA -keysize 2048 -validity 10000
   ```

2. Create `mobile/android/keystore.properties` (never commit it):

   ```properties
   storeFile=aisled-release.jks
   storePassword=…
   keyAlias=aisled
   keyPassword=…
   ```

3. Build. `bun run aab:release` produces the **AAB** the Play Store wants
   (`builds/aisled-release.aab`); `bun run apk:release` produces an APK for
   direct installs. Bump the version for every upload with
   `-PaisledVersionCode=6 -PaisledVersionName=1.05` passed to
   `tools/android-build.sh`, or edit `versionCode`/`versionName` in
   `android/app/build.gradle`.
4. Play Console → create app → upload the AAB to a testing track first, then
   production. Fill in the Data safety form: the app collects **no** data and
   stores everything on the device; the only network feature is optional cloud
   sync to storage the user configures (unencrypted, off by default).

Without `keystore.properties`, release builds are unsigned and the Play Store
will reject them — debug APKs (`bun run apk`) are for testing only.

Icons and splash screens: adaptive icon (forest background + lime loop /
orange pin foreground), monochrome fallback via the coloured icon, and a
paper-coloured splash for light mode plus a deep-green one for dark mode
(`drawable-port-night-*`). Native theme colours live in
`android/app/src/main/res/values{,-night}/colors.xml` and `values/styles.xml`.

## Changing icons or splash

`tools/make-assets.mjs` draws the source images from the favicon geometry
(`assets/icon-only.png`, `icon-foreground.png`, `icon-background.png`,
`splash.png`, `splash-dark.png`). After editing it:

```sh
bun run assets     # regenerates the PNGs, then all Android mipmaps and splash screens
```

## Notes and limits

- **Same local data as the website, separately stored.** The app keeps its list
  in the device WebView's `localStorage`; it is not shared with the browser
  version. Sync between them is **Export file / Import file** (available on both).
  Uninstalling the app removes its data — export a backup from Settings →
  Backup file if it matters. iOS is not supported; this project is Android only.
- **No network permission is used**, but the `INTERNET` permission stays declared
  by the Capacitor template (needed by the WebView). No analytics, no ads, no
  accounts.
- **Sharing, saving files and backups.** *Share list* opens Android's share
  sheet, and *Save .txt* opens the system "save as" picker through the local
  `SaveFilePlugin` (`android/app/src/main/java/app/aisled/mobile/SaveFilePlugin.java`).
  The customer-card button uses its own local `CardAppPlugin` next to it, which
  only lists and launches the supported loyalty apps declared under `<queries>`
  in `AndroidManifest.xml`.
  Backup export and import use the browser download / file input inside the
  WebView. These paths are reviewed in code and covered by logic tests but have
  not been exercised on a real device here — test them on a phone before
  submitting to a store.
- `android/gradle/wrapper/gradle-wrapper.properties` uses Gradle 9.8.2 **-bin**
  (the template shipped `-all`; `-bin` is enough to build and saves ~200 MB).
- `webDir` is `www/` and `base: "./"` in the root `vite.config.ts` matters: the
  bundle is loaded from `https://localhost` inside the Android WebView, so
  absolute `/assets/...` paths would break. `sync:web` refuses to
  copy a build without relative asset paths.
