// Draws the source images for the native apps into mobile/assets/ using sharp
// (installed with @capacitor/assets). Run once, then `bun run assets` turns them
// into Android mipmaps and splash screens.
//
//   bun tools/make-assets.mjs && bun run assets
//
// Brand mark: the Aisled loop in lime on forest green, with the orange pin.
import { mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(here, "..", "assets");
mkdirSync(outDir, { recursive: true });

const FOREST = "#18463B";
const FOREST_TILE_DARK = "#2A6557";
const LIME = "#DDF06C";
const ORANGE = "#FF7E47";
const PAPER = "#F7F4EB";
const PAPER_DARK = "#0E1A17";

/** The loop + pin, drawn in the 36-unit favicon space around the origin. */
function mark(stroke, pin) {
  return `
    <path d="M9 11.5h11.5a5 5 0 0 1 0 10H15a5 5 0 0 0 0 10h11"
      stroke="${stroke}" stroke-width="3.3" stroke-linecap="round" fill="none"/>
    <circle cx="27.2" cy="10" r="3.1" fill="${pin}"/>`;
}

/** Scales/centres the mark (bounds x 7.35..30.3, y 6.9..33.15) in a 1024 canvas. */
function centredMark(targetHeight, stroke, pin, opacity = 1) {
  const scale = targetHeight / 26.25;
  const cx = 18.8;
  const cy = 20.0;
  const tx = 512 - cx * scale;
  const ty = 512 - cy * scale;
  return `<g transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${scale.toFixed(3)})" opacity="${opacity}">${mark(stroke, pin)}</g>`;
}

const svg = (body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">${body}</svg>`;

async function write(name, svgText, size = 1024) {
  await sharp(Buffer.from(svgText)).resize(size, size).png().toFile(join(outDir, name));
  console.log("assets/" + name);
}

// ---- App icon (store listing + legacy Android): full-bleed forest tile with a soft lime
// glow in the top-right corner and the mark in lime. The platform applies its own mask.
await write(
  "icon-only.png",
  svg(`
    <defs>
      <radialGradient id="glow" cx="1" cy="0" r="0.9">
        <stop offset="0" stop-color="${LIME}" stop-opacity="0.22"/>
        <stop offset="1" stop-color="${LIME}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1024" height="1024" fill="${FOREST}"/>
    <rect width="1024" height="1024" fill="url(#glow)"/>
    ${centredMark(560, LIME, ORANGE)}`),
);

// ---- Adaptive icon layers (Android 8+): background is flat forest; the
// foreground keeps the mark inside the central safe zone (66% of the canvas).
await write("icon-background.png", svg(`<rect width="1024" height="1024" fill="${FOREST}"/>`));
await write("icon-foreground.png", svg(centredMark(600, LIME, ORANGE)));

// ---- Splash screens: the brand tile on the paper background (light) and on
// the deep green-black paper (dark), centred for both portrait and landscape.
function splash(background, tile, stroke, pin) {
  const tileSize = 300;
  const inset = (1024 - tileSize) / 2;
  const markScale = (tileSize * 0.62) / 26.25;
  const tx = 512 - 18.8 * markScale + 0; // centred in the tile
  const ty = 512 - 20.0 * markScale + 4;
  return svg(`
    <defs>
      <radialGradient id="halo" cx="1" cy="0" r="0.85">
        <stop offset="0" stop-color="${LIME}" stop-opacity="0.16"/>
        <stop offset="1" stop-color="${LIME}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1024" height="1024" fill="${background}"/>
    <rect width="1024" height="1024" fill="url(#halo)"/>
    <rect x="${inset}" y="${inset}" width="${tileSize}" height="${tileSize}" rx="${tileSize * 0.3}" fill="${tile}"/>
    <g transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${markScale.toFixed(3)})">${mark(stroke, pin)}</g>`);
}
// @capacitor/assets wants a large square (2732) and crops/scales it per density.
async function writeSplash(name, svgText) {
  await sharp(Buffer.from(svgText)).resize(2732, 2732).png().toFile(join(outDir, name));
  console.log("assets/" + name);
}
await writeSplash("splash.png", splash(PAPER, FOREST, LIME, ORANGE));
await writeSplash("splash-dark.png", splash(PAPER_DARK, FOREST_TILE_DARK, LIME, ORANGE));

// Android 13+ themed (monochrome) icons are not generated; the launcher falls
// back to the coloured adaptive icon.
