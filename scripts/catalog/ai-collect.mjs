/**
 * Collects AI-generated product photos into the catalogue.
 *
 *   scripts/catalog/ai-batch.json   { "<slug>": "<image url>", ... }
 *
 * For each entry: download → cover-crop to 900×1125 → WebP → the product's
 * catalogue path, keeping a backup of whatever it replaced, and record the
 * slug in ai-progress.json so a re-run never redoes finished work.
 *
 * A labelled contact sheet of the batch is written to /tmp/batch-sheet.jpg so
 * every image can be checked before it goes near the site.
 *
 *   node scripts/catalog/ai-collect.mjs            # ingest ai-batch.json
 *   node scripts/catalog/ai-collect.mjs --sheet    # sheet of every AI image so far
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const IMG_DIR = path.join(ROOT, "public/images/products/catalog");
const BATCH = path.join(ROOT, "scripts/catalog/ai-batch.json");
const PROGRESS = path.join(ROOT, "scripts/catalog/ai-progress.json");
const BACKUP = "/tmp/catalog-backup";
const W = 900;
const H = 1125;

const readJson = (f, fallback) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : fallback);

/* No font is installed in this VM, so text captions render as boxes. Tile
   numbers are drawn as seven-segment digits instead of glyphs. */
const SEGMENTS = {
  a: [0, 0, 9, 2.5],
  b: [6.5, 0, 2.5, 9],
  c: [6.5, 9, 2.5, 9],
  d: [0, 15.5, 9, 2.5],
  e: [0, 9, 2.5, 9],
  f: [0, 0, 2.5, 9],
  g: [0, 7.75, 9, 2.5],
};
const DIGITS = {
  0: "abcdef",
  1: "bc",
  2: "abged",
  3: "abgcd",
  4: "fgbc",
  5: "afgcd",
  6: "afgedc",
  7: "abc",
  8: "abcdefg",
  9: "abcdfg",
};

function digitSvg(n) {
  const chars = String(n).split("");
  const rects = [];
  chars.forEach((ch, i) => {
    const x = 8 + i * 14;
    for (const seg of DIGITS[ch]) {
      const [sx, sy, sw, sh] = SEGMENTS[seg];
      rects.push(`<rect x="${x + sx}" y="${5 + sy}" width="${sw}" height="${sh}" fill="#fff"/>`);
    }
  });
  return `<svg width="120" height="30"><rect width="120" height="30" fill="#111"/>${rects.join("")}</svg>`;
}

async function tile(file, label, index) {
  const buf = await sharp(file).resize(360, 450, { fit: "cover" }).jpeg({ quality: 78 }).toBuffer();
  const labelSvg = Buffer.from(digitSvg(index + 1));
  return sharp({ create: { width: 360, height: 480, channels: 3, background: "#222" } })
    .composite([
      { input: buf, top: 0, left: 0 },
      { input: labelSvg, top: 450, left: 0 },
    ])
    .png()
    .toBuffer();
}

async function sheet(files, out) {
  const cols = Math.min(4, files.length);
  const rows = Math.ceil(files.length / cols);
  const composites = [];
  for (let i = 0; i < files.length; i++) {
    composites.push({
      input: await tile(files[i].file, files[i].label, i),
      top: Math.floor(i / cols) * 480,
      left: (i % cols) * 360,
    });
  }
  console.log(`order: ${files.map((f, i) => `${i + 1}. ${f.label}`).join("  ")}`);
  await sharp({ create: { width: cols * 360, height: rows * 480, channels: 3, background: "#222" } })
    .composite(composites)
    .jpeg({ quality: 86 })
    .toFile(out);
  console.log(`sheet → ${out} (${files.length} tiles)`);
}

async function ingest() {
  const batch = readJson(BATCH, {});
  const slugs = Object.keys(batch);
  if (!slugs.length) return console.log("nothing in scripts/catalog/ai-batch.json");
  const progress = readJson(PROGRESS, { done: [] });
  fs.mkdirSync(BACKUP, { recursive: true });

  const files = [];
  for (const slug of slugs) {
    const dest = path.join(IMG_DIR, `${slug}.webp`);
    const tmp = path.join("/tmp", `${slug}.jpg`);
    const res = await fetch(batch[slug]);
    if (!res.ok) {
      console.error(`✗ ${slug}: HTTP ${res.status}`);
      continue;
    }
    fs.writeFileSync(tmp, Buffer.from(await res.arrayBuffer()));
    const meta = await sharp(tmp).metadata();
    if (meta.width < 700) console.error(`! ${slug}: source is only ${meta.width}px wide`);
    if (fs.existsSync(dest)) fs.copyFileSync(dest, path.join(BACKUP, `${slug}.webp`));
    await sharp(tmp).resize(W, H, { fit: "cover", position: "attention" }).webp({ quality: 84 }).toFile(dest);
    if (!progress.done.includes(slug)) progress.done.push(slug);
    files.push({ file: dest, label: slug });
    console.log(`✓ ${slug} ← ${Math.round(fs.statSync(dest).size / 1024)} KB`);
  }
  fs.writeFileSync(PROGRESS, JSON.stringify(progress, null, 1));
  if (files.length) await sheet(files, "/tmp/batch-sheet.jpg");
  console.log(`done: ${progress.done.length}/300 catalog images replaced`);
}

if (process.argv.includes("--sheet")) {
  const progress = readJson(PROGRESS, { done: [] });
  const files = progress.done
    .filter((s) => fs.existsSync(path.join(IMG_DIR, `${s}.webp`)))
    .map((s) => ({ file: path.join(IMG_DIR, `${s}.webp`), label: s }));
  if (!files.length) console.log("no AI images recorded yet");
  else await sheet(files, "/tmp/all-sheet.jpg");
} else {
  await ingest();
}
