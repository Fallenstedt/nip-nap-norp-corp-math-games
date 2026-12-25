/**
 * Cuts the two sheets of Bill (public/sprites/bill-1.webp and bill-2.webp) into
 * one picture per pose, so a page only loads the poses it shows. Run it again
 * after changing the sheets:
 *
 *   node scripts/cut-bill.mjs
 *
 * Writes public/dress-up/pose/<pose>.webp. Every picture is one whole cell of
 * its sheet, so Bill stays the same size and stands in the same spot in all of
 * them. Where the head is in each cell is in src/games/dress-up/logic/catalog.ts.
 *
 * Uses the copy of sharp that Next.js installs, so there's nothing extra to add.
 */
import { mkdir, rm } from "node:fs/promises";
import { createRequire } from "node:module";

const root = new URL("..", import.meta.url).pathname;
const requireFromNext = createRequire(createRequire(import.meta.url).resolve("next/package.json"));
const sharp = requireFromNext("sharp");

/** Keep in step with CELL in src/games/dress-up/logic/catalog.ts. */
const CELL = { width: 680, height: 765 };

/** The poses on each sheet, as they are laid out. */
const SHEETS = {
  "bill-1.webp": [
    ["point", "shy", "dance", "wave"],
    ["strong", "wow", "sit", "bow"],
  ],
  "bill-2.webp": [
    ["tada", "jump", "think", "cheer"],
    ["walk", "thumbs-up", "clap", "proud"],
  ],
};

const out = `${root}public/dress-up/pose/`;
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

let count = 0;
for (const [file, rows] of Object.entries(SHEETS)) {
  for (const [row, poses] of rows.entries()) {
    for (const [col, pose] of poses.entries()) {
      await sharp(`${root}public/sprites/${file}`)
        .extract({ left: col * CELL.width, top: row * CELL.height, ...CELL })
        .webp({ quality: 86, effort: 6 })
        .toFile(`${out}${pose}.webp`);
      count++;
    }
  }
}

console.log(`Cut ${count} poses.`);
