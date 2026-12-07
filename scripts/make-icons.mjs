/**
 * Makes every icon and launch screen from the logo (public/icons/logo.jpg).
 * Run it again after changing the logo or the brand colours:
 *
 *   node scripts/make-icons.mjs
 *
 * Writes:
 *   public/icons/logo-round.png          The round logo with see-through corners (site + header)
 *   public/icons/icon-192.png, -512.png  App icons ("any")
 *   public/icons/icon-maskable-512.png   App icon Android can crop to any shape
 *   public/icons/apple-touch-icon.png    iOS home screen icon (no transparency allowed)
 *   src/app/favicon.ico                  16, 32 and 48 px
 *   public/splash/*.jpg                  iOS launch screens (see src/lib/splash-screens.json)
 *
 * Uses the copy of sharp that Next.js installs, so there's nothing extra to add.
 */
import { mkdir, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import screens from "../src/lib/splash-screens.json" with { type: "json" };

const root = new URL("..", import.meta.url).pathname;
const requireFromNext = createRequire(createRequire(import.meta.url).resolve("next/package.json"));
const sharp = requireFromNext("sharp");

/** Keep in step with --background in src/app/globals.css and site.backgroundColor. */
const CREAM = "#fff9e5";

// The badge in logo.jpg is a circle centred at (512, 512) with a radius of about 462 px.
const CENTER = 512;
const RADIUS = 461;

async function roundLogo(size) {
  const crop = await sharp(`${root}public/icons/logo.jpg`)
    .extract({ left: CENTER - RADIUS, top: CENTER - RADIUS, width: RADIUS * 2, height: RADIUS * 2 })
    .resize(size, size)
    .toBuffer();
  const mask = Buffer.from(
    `<svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" /></svg>`,
  );
  return sharp(crop).ensureAlpha().composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
}

/** The round logo on a solid background, `scale` of the shorter side. */
async function onBackground(width, height, scale, background = CREAM) {
  const size = Math.round(Math.min(width, height) * scale);
  return sharp({ create: { width, height, channels: 3, background } }).composite([
    { input: await roundLogo(size), gravity: "center" },
  ]);
}

/** Small PNGs: a 256-colour palette looks the same for this flat, cartoon art. */
const smallPng = async (image) => sharp(await image).png({ palette: true, quality: 90, compressionLevel: 9 }).toBuffer();

/** An .ico holding PNGs (supported by every current browser). */
async function ico(sizes) {
  const images = await Promise.all(sizes.map((s) => roundLogo(s)));
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach((png, i) => {
    const entry = 6 + 16 * i;
    header.writeUInt8(sizes[i] % 256, entry);
    header.writeUInt8(sizes[i] % 256, entry + 1);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(png.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += png.length;
  });
  return Buffer.concat([header, ...images]);
}

const icons = `${root}public/icons/`;
await writeFile(`${icons}logo-round.png`, await smallPng(roundLogo(768)));
await writeFile(`${icons}icon-192.png`, await smallPng(roundLogo(192)));
await writeFile(`${icons}icon-512.png`, await smallPng(roundLogo(512)));
// Maskable icons get cropped to a circle as small as 80% across, so keep the badge inside that.
await writeFile(`${icons}icon-maskable-512.png`, await smallPng((await onBackground(512, 512, 0.78)).png().toBuffer()));
await writeFile(`${icons}apple-touch-icon.png`, await smallPng((await onBackground(180, 180, 0.92)).png().toBuffer()));
await writeFile(`${root}src/app/favicon.ico`, await ico([16, 32, 48]));

const splash = `${root}public/splash/`;
await rm(splash, { recursive: true, force: true });
await mkdir(splash, { recursive: true });
for (const { width, height, ratio } of screens) {
  const [w, h] = [width * ratio, height * ratio];
  await (await onBackground(w, h, 0.62)).jpeg({ quality: 80, mozjpeg: true }).toFile(`${splash}${w}x${h}.jpg`);
}

console.log(`Made 6 icons and ${screens.length} launch screens.`);
