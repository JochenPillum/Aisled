// Copies the newest Gradle output (debug APK, release APK or release AAB) into
// mobile/builds/ under a stable name, so the installable file is easy to find.
// Used by `bun run apk`, `apk:release` and `aab:release`.
import { copyFileSync, existsSync, mkdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const mobileDir = resolve(here, "..");
const outputs = join(mobileDir, "android", "app", "build", "outputs");
const builds = join(mobileDir, "builds");
mkdirSync(builds, { recursive: true });

const candidates = [
  ["apk/debug/app-debug.apk", "aisled-debug.apk"],
  ["apk/release/app-release.apk", "aisled-release.apk"],
  ["bundle/release/app-release.aab", "aisled-release.aab"],
];

let copied = 0;
for (const [from, to] of candidates) {
  const source = join(outputs, from);
  if (!existsSync(source)) continue;
  const target = join(builds, to);
  copyFileSync(source, target);
  console.log(`builds/${to}  (${(statSync(target).size / 1024 / 1024).toFixed(1)} MB)`);
  copied++;
}
if (copied === 0) {
  console.error("No Gradle output found in android/app/build/outputs — did the build succeed?");
  process.exit(1);
}
