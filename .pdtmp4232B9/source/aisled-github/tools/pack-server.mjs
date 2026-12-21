// Packs everything needed to RUN Aisled into one folder: aisled-server/
//
//   bun run pack
//
// The folder holds the built site (index.html, assets/, favicon.svg) and
// server.mjs. No source, tests, tooling or node_modules — copy the folder to a
// server and run "node server.mjs" (Node.js 24+) or "bun server.mjs".

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const DIST = join(ROOT, "dist");
const OUT = join(ROOT, "aisled-server");

if (!existsSync(join(DIST, "index.html"))) {
  console.error('No build found in dist/. Run "bun run build" first (or use "bun run pack").');
  process.exit(1);
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

// Built site, with the contents of dist/ at the top of the folder.
for (const entry of readdirSync(DIST)) {
  cpSync(join(DIST, entry), join(OUT, entry), { recursive: true });
}
cpSync(join(ROOT, "server.mjs"), join(OUT, "server.mjs"));

writeFileSync(
  join(OUT, "README.txt"),
  `Aisled — ready to run
=====================

This folder is everything needed to serve Aisled. Nothing to install, nothing
to build.

Run it (Node.js 24+ or Bun):

    node server.mjs
    # or
    bun server.mjs

Then open http://localhost:3000/ in a browser.

Settings (environment variables):

    PORT=8080 node server.mjs       port to listen on (default 3000)
    HOST=127.0.0.1 node server.mjs  address to bind (default 0.0.0.0, all interfaces)

Put it behind nginx, Caddy or another reverse proxy for HTTPS. HTTPS is
recommended so phones can use the share sheet and clipboard.

No server needed?
-----------------
This folder is also a plain static site: upload index.html, favicon.svg and
assets/ to any web host or web root. Paths are relative, so it works at a
domain root or in a subfolder.

Notes
-----
- Aisled is browser-only: lists and layouts are saved in each visitor's own
  browser (localStorage). There is no database and nothing is stored here.
- Moving data between devices is done inside the app on Step 1 with
  "Export file" / "Import file".
- server.mjs has no dependencies; package.json is not needed.
`,
);

const files = [];
(function walk(dir, prefix = "") {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) walk(join(dir, entry.name), rel);
    else files.push(rel);
  }
})(OUT);
console.log(
  `Packed ${files.length} files into aisled-server/:\n  ${files.sort((a, b) => a.localeCompare(b)).join("\n  ")}`,
);
