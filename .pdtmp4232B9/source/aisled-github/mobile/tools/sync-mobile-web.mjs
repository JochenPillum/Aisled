// Copies the built web app (../dist) into mobile/www, which is the folder
// Capacitor packages into the Android app. Run through `bun run sync:web`
// (or `bun run sync`, which also runs `cap sync`).
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const mobileDir = resolve(here, "..");
const rootDir = resolve(mobileDir, "..");
const distDir = join(rootDir, "dist");
const wwwDir = join(mobileDir, "www");

if (!existsSync(join(distDir, "index.html"))) {
  console.error("No web build found in ../dist. Run `bun run build` in the project root first (or `bun run pack`).");
  process.exit(1);
}

rmSync(wwwDir, { recursive: true, force: true });
mkdirSync(wwwDir, { recursive: true });
cpSync(distDir, wwwDir, { recursive: true });

// The mobile app must load its assets relative to its own bundle root, so make
// sure the build really is relative (vite.config.ts sets base: "./").
const index = readFileSync(join(wwwDir, "index.html"), "utf8");
if (!index.includes('src="./assets/') && !index.includes('href="./assets/')) {
  console.error("www/index.html does not use relative ./assets/ paths — check `base: \"./\"` in vite.config.ts.");
  process.exit(1);
}

let files = 0;
let bytes = 0;
function count(dir) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const info = statSync(full);
    if (info.isDirectory()) count(full);
    else {
      files++;
      bytes += info.size;
    }
  }
}
count(wwwDir);
console.log(`mobile/www ready: ${files} files, ${(bytes / 1024).toFixed(0)} kB copied from dist/`);
