// Aisled production server — zero dependencies, runs on Node.js 24+ or Bun.
//
//   bun run build        # creates dist/
//   node server.mjs      # or: bun server.mjs
//
// Environment:
//   PORT        port to listen on (default 3000)
//   HOST        address to bind (default 0.0.0.0)
//   AISLED_DIST folder holding the built files (default ./dist next to this file)
//
// Aisled is a static, browser-only app: no API, no database, no secrets.

import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const SELF = fileURLToPath(import.meta.url);
const ROOT = resolve(fileURLToPath(new URL(".", import.meta.url)));

// Where the built files live:
//   1. AISLED_DIST if set (a path, or relative to this file's folder).
//   2. ./dist next to this file (the full source project after "bun run build").
//   3. This file's own folder (the packed folder, where index.html sits beside server.mjs).
function findDist() {
  if (process.env.AISLED_DIST) return resolve(ROOT, process.env.AISLED_DIST);
  const built = join(ROOT, "dist");
  if (existsSync(join(built, "index.html"))) return built;
  return ROOT;
}

const DIST = findDist();
const INDEX = join(DIST, "index.html");
const PORT = Number.parseInt(process.env.PORT ?? "3000", 10);
const HOST = process.env.HOST || "0.0.0.0";

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".xml": "application/xml; charset=utf-8",
};

if (!existsSync(INDEX)) {
  console.error(
    `Aisled: no index.html found in ${DIST}.\nRun "bun run build" first, or set AISLED_DIST to the folder that holds index.html.`,
  );
  process.exit(1);
}

if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
  console.error(`Aisled: PORT must be a number between 1 and 65535 (got "${process.env.PORT}").`);
  process.exit(1);
}

/** Maps a URL path to a file inside DIST, or null if it would escape the folder. */
function resolveFile(pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  if (decoded.includes("\0")) return null;

  const relative = normalize(decoded).replace(/^([/\\])+/, "");
  const filePath = resolve(DIST, relative);
  if (filePath !== DIST && !filePath.startsWith(DIST + sep)) return null;
  return filePath;
}

function isFile(filePath) {
  try {
    return statSync(filePath).isFile();
  } catch {
    return false;
  }
}

function cacheControl(pathname, filePath) {
  // Vite gives bundled files a content hash in their name, so they can be cached
  // forever. Everything else (index.html, favicon) revalidates each visit.
  if (pathname.startsWith("/assets/") || filePath.endsWith(".woff2")) {
    return "public, max-age=31536000, immutable";
  }
  return "no-cache";
}

function sendFile(request, response, filePath, pathname, statusCode = 200) {
  const stats = statSync(filePath);
  const type = MIME_TYPES[extname(filePath).toLowerCase()] || "application/octet-stream";
  const headers = {
    "Content-Type": type,
    "Content-Length": stats.size,
    "Cache-Control": cacheControl(pathname, filePath),
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Frame-Options": "SAMEORIGIN",
  };

  if (request.method === "HEAD") {
    response.writeHead(statusCode, headers);
    response.end();
    return;
  }

  response.writeHead(statusCode, headers);
  if (statusCode === 200) {
    const stream = createReadStream(filePath);
    stream.on("error", () => response.destroy());
    stream.pipe(response);
  } else {
    response.end();
  }
}

function sendText(response, statusCode, message, extraHeaders = {}) {
  const body = `${message}\n`;
  response.writeHead(statusCode, {
    "Content-Type": "text/plain; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    ...extraHeaders,
  });
  response.end(body);
}

const server = createServer((request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    sendText(response, 405, "Method Not Allowed", { Allow: "GET, HEAD" });
    return;
  }

  let pathname;
  try {
    pathname = new URL(request.url ?? "/", "http://localhost").pathname;
  } catch {
    sendText(response, 400, "Bad Request");
    return;
  }

  const filePath = resolveFile(pathname);
  if (!filePath) {
    sendText(response, 400, "Bad Request");
    return;
  }

  // Never serve this script itself (it sits beside index.html in the packed folder).
  if (filePath === SELF) {
    sendText(response, 404, "Not Found");
    return;
  }

  // A real file (index.html, /assets/…, /favicon.svg, …).
  if (isFile(filePath)) {
    sendFile(request, response, filePath, pathname);
    return;
  }

  // Folder URLs such as "/" → index.html.
  if (isFile(join(filePath, "index.html"))) {
    sendFile(request, response, join(filePath, "index.html"), "/index.html");
    return;
  }

  // Missing files with an extension are real 404s.
  if (extname(pathname)) {
    sendText(response, 404, "Not Found");
    return;
  }

  // Any other route falls back to the app shell, which lets Aisled open at
  // whatever URL it was served from.
  sendFile(request, response, INDEX, "/index.html", 200);
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Aisled: port ${PORT} is already in use. Pick another with PORT=8080.`);
    process.exit(1);
  }
  throw error;
});

server.listen(PORT, HOST, () => {
  console.log(`Aisled is running at http://${HOST === "0.0.0.0" ? "localhost" : HOST}:${PORT}/`);
  console.log(`Serving ${DIST}`);
});

function shutdown() {
  server.close(() => process.exit(0));
  // Don't hang on keep-alive connections while shutting down.
  setTimeout(() => process.exit(0), 2000).unref();
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
