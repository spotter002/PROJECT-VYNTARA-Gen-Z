/**
 * Photoreal catalog renderer.
 *
 * Instead of drawing products from vectors, every product is built from a real
 * studio photograph of a blank item (scripts/catalog/templates). The blank is
 * separated from its backdrop, recoloured to the catalog's exact colorway while
 * keeping its folds, weave and lighting, and then the product's artwork motif is
 * printed onto the surface with ink that folds with the fabric.
 *
 * Run: node scripts/render-catalog-photoreal.mjs [--only=slug] [--limit=n]
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { motif, hexToRgb, luminance, rng, shade } from "./catalog/motifs.mjs";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "public/images/products/catalog");
const TPL = path.join(ROOT, "scripts/catalog/templates");
const W = 900;
const H = 1125;

const maskCache = new Map();
function maskFor(tpl, base) {
  if (!maskCache.has(tpl)) maskCache.set(tpl, buildMask(base, tpl));
  return maskCache.get(tpl);
}

const COLORWAYS = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/catalog/colorways.json"), "utf8"));

const rows = ["part1", "part2", "part3"]
  .flatMap((p) => fs.readFileSync(path.join(ROOT, "scripts/catalog", `${p}.tsv`), "utf8").split("\n"))
  .filter((l) => l.trim())
  .map((line, index) => {
    const [name, category, art, place] = line.split("|").map((s) => s.trim());
    return { n: index + 1, name, category, art, place };
  });

if (rows.length !== 300) throw new Error(`expected 300 rows, got ${rows.length}`);

const pickColorway = (i) => COLORWAYS[(i - 1) % COLORWAYS.length];
const slugOf = (name, n) =>
  `${name
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}-${String(n).padStart(3, "0")}`;

/* --------------------------------------------------------------- templates */

/**
 * Anchors are fractions of the product's bounding box inside the photo:
 * [centreX, centreY, width]. Keeping them relative means one template works for
 * every composition without hand-measuring each photo.
 */
const ANCHORS = {
  "tee-front": { chest: [0.5, 0.36, 0.44], left: [0.34, 0.29, 0.18], sleeve: [0.185, 0.3, 0.15], pocket: [0.5, 0.63, 0.17], front: [0.5, 0.36, 0.44], bib: [0.5, 0.4, 0.34], large: [0.5, 0.42, 0.6], leg: [0.5, 0.55, 0.32] },
  "tee-back": { back: [0.5, 0.36, 0.46], chest: [0.5, 0.36, 0.44], large: [0.5, 0.44, 0.62], left: [0.5, 0.3, 0.2] },
  "long-sleeve": { chest: [0.5, 0.36, 0.44], left: [0.34, 0.29, 0.18], sleeve: [0.13, 0.36, 0.13], back: [0.5, 0.36, 0.44], pocket: [0.5, 0.62, 0.16] },
  polo: { chest: [0.5, 0.42, 0.4], left: [0.345, 0.34, 0.17], sleeve: [0.18, 0.4, 0.14], back: [0.5, 0.4, 0.4], pocket: [0.5, 0.6, 0.15] },
  jersey: { chest: [0.5, 0.36, 0.46], front: [0.5, 0.36, 0.46], left: [0.32, 0.29, 0.18], sleeve: [0.175, 0.31, 0.15], back: [0.5, 0.36, 0.46], large: [0.5, 0.42, 0.62] },
  hoodie: { chest: [0.5, 0.48, 0.4], left: [0.335, 0.42, 0.17], pocket: [0.5, 0.62, 0.16], back: [0.5, 0.44, 0.42], sleeve: [0.16, 0.46, 0.13] },
  sweatshirt: { chest: [0.5, 0.42, 0.42], left: [0.34, 0.35, 0.17], sleeve: [0.15, 0.4, 0.13], back: [0.5, 0.42, 0.42] },
  "zip-hoodie": { chest: [0.5, 0.47, 0.34], left: [0.36, 0.4, 0.14], back: [0.5, 0.45, 0.4] },
  jacket: { chest: [0.5, 0.42, 0.34], left: [0.36, 0.36, 0.14], back: [0.5, 0.42, 0.36], sleeve: [0.16, 0.42, 0.12] },
  tank: { chest: [0.5, 0.38, 0.36], left: [0.36, 0.33, 0.16], back: [0.5, 0.38, 0.36] },
  pants: { leg: [0.36, 0.56, 0.24], front: [0.5, 0.5, 0.34], side: [0.5, 0.5, 0.3], chest: [0.5, 0.5, 0.3] },
  shorts: { leg: [0.35, 0.54, 0.26], front: [0.5, 0.52, 0.4], chest: [0.5, 0.52, 0.4] },
  skirt: { front: [0.5, 0.52, 0.3], leg: [0.5, 0.55, 0.26], chest: [0.5, 0.5, 0.28] },
  dress: { chest: [0.5, 0.33, 0.3], front: [0.5, 0.5, 0.32], back: [0.5, 0.4, 0.32] },
  apron: { bib: [0.5, 0.45, 0.38], chest: [0.5, 0.45, 0.38], front: [0.5, 0.5, 0.4] },
  overalls: { bib: [0.5, 0.36, 0.3], chest: [0.5, 0.36, 0.3], front: [0.5, 0.45, 0.34], leg: [0.5, 0.55, 0.26] },
  cap: { front: [0.46, 0.36, 0.34], brim: [0.42, 0.48, 0.22], crown: [0.5, 0.31, 0.26], side: [0.5, 0.36, 0.3] },
  beanie: { front: [0.5, 0.42, 0.4], side: [0.5, 0.42, 0.36] },
  bucket: { front: [0.5, 0.4, 0.36], side: [0.5, 0.42, 0.34] },
  tote: { front: [0.5, 0.56, 0.52], large: [0.5, 0.55, 0.56] },
  backpack: { front: [0.5, 0.55, 0.44], side: [0.5, 0.55, 0.4] },
  duffel: { front: [0.48, 0.52, 0.42], side: [0.48, 0.52, 0.38] },
  sock: { front: [0.4, 0.6, 0.34], side: [0.4, 0.6, 0.3] },
  sneaker: { side: [0.5, 0.56, 0.34], front: [0.5, 0.56, 0.32] },
  boot: { side: [0.5, 0.56, 0.3], front: [0.5, 0.56, 0.28] },
  mug: { front: [0.4, 0.55, 0.5], side: [0.4, 0.55, 0.46], brim: [0.4, 0.42, 0.4] },
  glass: { front: [0.5, 0.56, 0.42] },
  tumbler: { front: [0.5, 0.58, 0.4] },
  bottle: { front: [0.5, 0.6, 0.38] },
  plate: { front: [0.5, 0.5, 0.54], large: [0.5, 0.5, 0.56] },
  bowl: { front: [0.5, 0.52, 0.42] },
  board: { front: [0.5, 0.48, 0.5] },
  towel: { front: [0.5, 0.5, 0.46], large: [0.5, 0.5, 0.5] },
  umbrella: { front: [0.5, 0.42, 0.56], large: [0.5, 0.42, 0.58] },
  hamper: { front: [0.5, 0.5, 0.46] },
  cooler: { front: [0.5, 0.54, 0.4] },
  pen: { front: [0.5, 0.55, 0.16] },
  journal: { front: [0.5, 0.5, 0.42] },
  "phone-case": { front: [0.5, 0.5, 0.4] },
  "power-bank": { front: [0.5, 0.5, 0.34] },
  plush: { front: [0.5, 0.56, 0.3] },
  framed: { front: [0.5, 0.5, 0.56] },
  window: { large: [0.5, 0.5, 0.62], front: [0.5, 0.5, 0.56] },
  wall: { large: [0.5, 0.48, 0.62], front: [0.5, 0.48, 0.56] },
  sticker: { front: [0.5, 0.5, 0.5] },
};

/** Decides which photographed blank (and where the print lands) a product uses. */
function resolve(entry) {
  const n = entry.name.toLowerCase();
  const p = entry.place || "chest";
  const t = (tpl, mode = "product") => ({ tpl, mode, anchor: ANCHORS[tpl][p] || ANCHORS[tpl].front || ANCHORS[tpl].chest || ANCHORS[tpl].large });

  // headwear first: "bucket hat" must not fall through to the bucket rule
  if (/beanie|toque/.test(n)) return t("beanie");
  if (/bucket hat|sun hat|beret|trapper|ivy cap/.test(n)) return t("bucket");
  if (/cap|hat|visor/.test(n)) return t("cap");

  if (/window|glass door|mirror|fleet van|vehicle|mural|pillar wrap|elevator|staircase|wall|shelf-edge|counter-front/.test(n)) return t("window", "surface");
  if (/decal|sticker|film|cling|sign|wrap|band|strip/.test(n)) return t(n.includes("wall") ? "wall" : "sticker", "surface");
  if (/umbrella|parasol/.test(n)) return t("umbrella");
  if (/framed art/.test(n)) return t("framed");
  if (/plush|mascot/.test(n)) return t("plush");
  if (/phone case/.test(n)) return { tpl: "phone-case", mode: "product", anchor: ANCHORS["phone-case"].front };
  if (/power bank/.test(n)) return { tpl: "power-bank", mood: "product", mode: "product", anchor: ANCHORS["power-bank"].front };
  if (/journal|organiser|organizer/.test(n)) return { tpl: "journal", mode: "product", anchor: ANCHORS.journal[(p === "chest" ? "front" : p)] || ANCHORS.journal.front };
  if (/pen|keychain|keyring|opener|lanyard/.test(n)) return { tpl: "pen", mode: "product", anchor: ANCHORS.pen.front };
  if (/backpack|drawstring sack/.test(n)) return t("backpack");
  if (/duffel|weekender|hamper|basket|picnic/.test(n)) return t(n.includes("duffel") ? "duffel" : "hamper");
  if (/cooler|lunch box|bento|ice bucket/.test(n)) return t("cooler");
  if (/towel|blanket|napkin|placemat|oven mitt|spill mat|coaster|cushion|seat/.test(n)) return t("towel");
  if (/cutting board|serving tray|platter|bamboo board/.test(n)) return t("board");
  if (/plate|party plate/.test(n)) return t("plate");
  if (/bowl|pitcher|jug|shaker|pourer|bucket/.test(n)) return t("bowl");
  if (/mug|cup|koozie|can cooler/.test(n)) return t("mug");
  if (/bottle|flask|thermos|tumbler|sippy/.test(n)) return t(/tumbler|thermos/.test(n) ? "tumbler" : "bottle");
  if (/glass|wine|pint|coupe|shot/.test(n)) return t("glass");
  if (/sneaker|sandal|flip flop|slipper|shoe/.test(n)) return t("sneaker");
  if (/boot|clog/.test(n)) return t("boot");
  if (/sock/.test(n)) return t("sock");
  if (/scarf|bandana|tie|gaiter|headband|sweatband/.test(n)) return t("tote");
  if (/backpack|sack|duffel|bag|tote|pouch|messenger|hamper/.test(n)) return t("tote");
  if (/apron/.test(n)) return t("apron");
  if (/coverall|dungaree|overalls|jumpsuit|boiler suit/.test(n)) return t("overalls");
  if (/pinafore|netball dress|dress/.test(n)) return t("dress");
  if (/skirt|culottes/.test(n)) return t("skirt");
  if (/joggers|sweatpants|trousers|pants|jeans|leggings|pyjama/.test(n)) return t("pants");
  if (/shorts|cycling shorts|gym shorts/.test(n)) return t("shorts");
  if (/junior|kids/.test(n) && /tee/.test(n)) return t("tee-front");
  if (/long-sleeve|long sleeve/.test(n)) return t("long-sleeve");
  if (/zip-up|zip hoodie|full-zip/.test(n)) return t("zip-hoodie");
  if (/hoodie|poncho/.test(n)) return t("hoodie");
  if (/sweatshirt|sweater|fleece|quarter-zip|half-zip/.test(n)) return t("sweatshirt");
  if (/jacket|windbreaker|bomber|coat|blazer|raincoat|vest|gilet/.test(n)) return t(/vest|gilet/.test(n) ? "jacket" : "jacket");
  if (/tank|sleeveless/.test(n)) return t("tank");
  if (/jersey|kit|training top|warm-up|singlet|referee/.test(n)) return t("jersey");
  if (/polo|cricket/.test(n)) return t("polo");
  if (/tee|t-shirt|henley|shirt|tunic|waistcoat/.test(n)) {
    if (p === "back") return { tpl: "tee-back", mode: "product", anchor: ANCHORS["tee-back"].back || ANCHORS["tee-back"].chest };
    return t("tee-front");
  }
  return t("tee-front");
}

/* -------------------------------------------------------------- raw buffers */

const baseCache = new Map();

async function loadBase(file) {
  if (baseCache.has(file)) return baseCache.get(file);
  const { data } = await sharp(path.join(TPL, file))
    .resize(W, H, { fit: "cover", position: "centre" })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const lum = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) {
    const o = i * 3;
    lum[i] = 0.299 * data[o] + 0.587 * data[o + 1] + 0.114 * data[o + 2];
  }
  const chroma = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) chroma[i] = data[i * 3] - data[i * 3 + 2];
  const bs = [];
  const bl = [];
  for (let y = 0; y < H; y += 4) {
    for (let x = 0; x < 24; x++) {
      const a = y * W + x;
      const b = y * W + W - 1 - x;
      bs.push(chroma[a], chroma[b]);
      bl.push(lum[a], lum[b]);
    }
  }
  for (let x = 0; x < W; x += 4) {
    for (let y = 0; y < 20; y++) {
      bs.push(chroma[y * W + x], chroma[(H - 1 - y) * W + x]);
      bl.push(lum[y * W + x], lum[(H - 1 - y) * W + x]);
    }
  }
  const median = (arr) => {
    const s = arr.slice().sort((p, q) => p - q);
    return s[s.length >> 1];
  };
  // contrast of the object against the backdrop drives the mask sensitivity,
  // which keeps low-contrast material shots (glazed mug, steel) from being halved
  const cs = [];
  const cl = [];
  for (let y = Math.round(H * 0.36); y < H * 0.68; y += 2)
    for (let x = Math.round(W * 0.34); x < W * 0.66; x += 2) {
      cs.push(chroma[y * W + x]);
      cl.push(lum[y * W + x]);
    }
  const entry = {
    data,
    lum,
    chroma,
    bgChroma: median(bs),
    bgLum: median(bl),
    centerChroma: median(cs),
    centerLum: median(cl),
  };
  baseCache.set(file, entry);
  return entry;
}

/**
 * Separates the product from its seamless backdrop.
 *
 * The backdrop has a warm-to-cool gradient across the frame, so both luminance
 * and chroma are modelled as smooth surfaces fitted through the empty frame.
 * The flood then walks the backdrop from the edge but may not cross a strong
 * edge, which keeps it out of product interiors that happen to match the
 * backdrop's tone (glazed mugs, steel) and out of neutral floor shadows.
 */
// Backdrop reconstruction: a coarse grid of low percentiles, with product cells
// inpainted from their neighbours, then bilinear sampling. Gives a smooth
// backdrop surface that absorbs lighting and colour casts in any direction.
function backgroundModel(lum, chroma) {
  const cols = 15;
  const rows = 19;
  const cw = W / cols;
  const ch = H / rows;
  const L = new Float32Array(cols * rows);
  const C = new Float32Array(cols * rows);
  for (let gy = 0; gy < rows; gy++)
    for (let gx = 0; gx < cols; gx++) {
      const ls = [];
      const cs = [];
      for (let y = Math.floor(gy * ch) + 2; y < Math.min(H, (gy + 1) * ch) - 2; y += 2)
        for (let x = Math.floor(gx * cw) + 2; x < Math.min(W, (gx + 1) * cw) - 2; x += 2) {
          const i = y * W + x;
          ls.push(lum[i]);
          cs.push(chroma[i]);
        }
      ls.sort((a, b) => a - b);
      cs.sort((a, b) => a - b);
      const p = (arr) => arr[Math.floor(arr.length * 0.2)] ?? 200;
      L[gy * cols + gx] = p(ls);
      C[gy * cols + gx] = p(cs);
    }

  const neighbours = (gx, gy) => {
    const out = [];
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const nx = gx + dx;
        const ny = gy + dy;
        if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
        out.push(ny * cols + nx);
      }
    return out;
  };

  // cells that sit on the product are brighter than everything around them; they
  // are replaced by the local backdrop until the whole grid is a smooth surface
  for (let pass = 0; pass < 8; pass++) {
    const bad = [];
    for (let gy = 0; gy < rows; gy++)
      for (let gx = 0; gx < cols; gx++) {
        const i = gy * cols + gx;
        const ns = neighbours(gx, gy).filter((n) => !L.__bad?.[n]);
        if (!ns.length) continue;
        const med = ns.map((n) => L[n]).sort((a, b) => a - b)[ns.length >> 1];
        if (L[i] > med + 9) bad.push(i);
      }
    if (!bad.length) break;
    L.__bad = L.__bad || {};
    for (const i of bad) {
      const gx = i % cols;
      const gy = (i / cols) | 0;
      const ns = neighbours(gx, gy).filter((n) => !(L.__bad && L.__bad[n]));
      if (!ns.length) continue;
      L[i] = ns.reduce((s, n) => s + L[n], 0) / ns.length;
      C[i] = ns.reduce((s, n) => s + C[n], 0) / ns.length;
      L.__bad[i] = 1;
    }
  }

  // light smoothing of the grid
  for (let pass = 0; pass < 2; pass++) {
    const nl = Float32Array.from(L);
    const nc = Float32Array.from(C);
    for (let gy = 0; gy < rows; gy++)
      for (let gx = 0; gx < cols; gx++) {
        const ns = neighbours(gx, gy);
        const all = [gy * cols + gx, ...ns];
        nl[gy * cols + gx] = all.reduce((s, n) => s + L[n], 0) / all.length;
        nc[gy * cols + gx] = all.reduce((s, n) => s + C[n], 0) / all.length;
      }
    L.set(nl);
    C.set(nc);
  }

  const sample = (grid, x, y) => {
    const fx = Math.min(cols - 1.001, Math.max(0, x / cw - 0.5));
    const fy = Math.min(rows - 1.001, Math.max(0, y / ch - 0.5));
    const x0 = Math.floor(fx);
    const y0 = Math.floor(fy);
    const tx = fx - x0;
    const ty = fy - y0;
    const a = grid[y0 * cols + x0];
    const b = grid[y0 * cols + x0 + 1];
    const c = grid[(y0 + 1) * cols + x0];
    const d = grid[(y0 + 1) * cols + x0 + 1];
    return a * (1 - tx) * (1 - ty) + b * tx * (1 - ty) + c * (1 - tx) * ty + d * tx * ty;
  };

  return {
    lum: (i) => sample(L, i % W, (i / W) | 0),
    chroma: (i) => sample(C, i % W, (i / W) | 0),
  };
}

function erodeMask(src, n) {
  let m = src;
  for (let pass = 0; pass < n; pass++) {
    const e = new Uint8Array(W * H);
    for (let y = 1; y < H - 1; y++)
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x;
        if (m[i] && m[i - 1] && m[i + 1] && m[i - W] && m[i + W]) e[i] = 255;
      }
    m = e;
  }
  return m;
}

function dilateMask(src, n) {
  let m = src;
  for (let pass = 0; pass < n; pass++) {
    const e = new Uint8Array(W * H);
    for (let y = 1; y < H - 1; y++)
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x;
        if (m[i] || m[i - 1] || m[i + 1] || m[i - W] || m[i + W]) e[i] = 255;
      }
    m = e;
  }
  return m;
}

/** Fills everything the backdrop cannot reach, so texture holes close up. */
function fillHolesMask(src) {
  const N = W * H;
  const outside = new Uint8Array(N);
  const q = new Int32Array(N);
  let head = 0;
  let tail = 0;
  const go = (i) => {
    if (outside[i] || src[i]) return;
    outside[i] = 1;
    q[tail++] = i;
  };
  for (let x = 0; x < W; x++) {
    go(x);
    go((H - 1) * W + x);
  }
  for (let y = 0; y < H; y++) {
    go(y * W);
    go(y * W + W - 1);
  }
  while (head < tail) {
    const i = q[head++];
    const x = i % W;
    const y = (i / W) | 0;
    if (x > 0) go(i - 1);
    if (x < W - 1) go(i + 1);
    if (y > 0) go(i - W);
    if (y < H - 1) go(i + W);
  }
  const out = new Uint8Array(N);
  for (let i = 0; i < N; i++) if (src[i] || !outside[i]) out[i] = 255;
  return out;
}

function buildMask({ lum, chroma }, tpl) {
  const N = W * H;
  const sl = blurFloat(lum, 2);
  const sc = blurFloat(chroma, 2);
  const grad = new Float32Array(N);
  for (let y = 1; y < H - 1; y++)
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      const gl = Math.hypot(sl[i + 1] - sl[i - 1], sl[i + W] - sl[i - W]) / 2;
      const gc = Math.hypot(sc[i + 1] - sc[i - 1], sc[i + W] - sc[i - W]) / 2;
      grad[i] = gl + gc * 1.5;
    }

  // The product's silhouette is a closed contour, so walking the backdrop in from
  // the frame across pixels that carry no edge leaves the product behind. Trying
  // thresholds from strict to loose finds the first one where the silhouette
  // closes without the backdrop leaking inside.
  const flood = (t) => {
    const seen = new Uint8Array(N);
    const q = new Int32Array(N);
    let head = 0;
    let tail = 0;
    const go = (i) => {
      if (seen[i] || grad[i] >= t) return;
      seen[i] = 1;
      q[tail++] = i;
    };
    for (let x = 0; x < W; x++) {
      go(x);
      go((H - 1) * W + x);
    }
    for (let y = 0; y < H; y++) {
      go(y * W);
      go(y * W + W - 1);
    }
    while (head < tail) {
      const i = q[head++];
      const x = i % W;
      const y = (i / W) | 0;
      if (x > 0) go(i - 1);
      if (x < W - 1) go(i + 1);
      if (y > 0) go(i - W);
      if (y < H - 1) go(i + W);
    }
    const m = new Uint8Array(N);
    let area = 0;
    for (let i = 0; i < N; i++)
      if (!seen[i]) {
        m[i] = 255;
        area++;
      }
    return { m, frac: area / N };
  };

  const centre = (H >> 1) * W + (W >> 1);
  let chosen = null;
  for (const t of [1.4, 1.8, 2.2, 2.6, 3, 3.5, 4, 5, 6, 7, 8.5, 10, 12, 15, 19, 24]) {
    const r = flood(t);
    if (r.frac > 0.06 && r.frac < 0.7 && r.m[centre]) {
      chosen = r;
      break;
    }
    if (!chosen && r.m[centre] && r.frac > 0.06) chosen = r;
  }
  const raw = (chosen || flood(6)).m;

  // keep the product's connected pieces, dropping specks and the mannequin neck
  const label = new Int32Array(N).fill(-1);
  const areas = [];
  const stack = [];
  for (let i = 0; i < N; i++) {
    if (!raw[i] || label[i] >= 0) continue;
    const id = areas.length;
    let area = 0;
    stack.push(i);
    label[i] = id;
    while (stack.length) {
      const p = stack.pop();
      area++;
      const x = p % W;
      const y = (p / W) | 0;
      if (x > 0 && raw[p - 1] && label[p - 1] < 0) { label[p - 1] = id; stack.push(p - 1); }
      if (x < W - 1 && raw[p + 1] && label[p + 1] < 0) { label[p + 1] = id; stack.push(p + 1); }
      if (y > 0 && raw[p - W] && label[p - W] < 0) { label[p - W] = id; stack.push(p - W); }
      if (y < H - 1 && raw[p + W] && label[p + W] < 0) { label[p + W] = id; stack.push(p + W); }
    }
    areas.push(area);
  }
  const biggest = Math.max(0, ...areas);
  const keep = new Set(areas.map((a, i) => (a >= Math.max(2500, biggest * 0.1) ? i : -1)).filter((i) => i >= 0));
  let m = new Uint8Array(N);
  for (let i = 0; i < N; i++) if (raw[i] && keep.has(label[i])) m[i] = 255;

  // pull in the contour band: that is where the flood stopped, so it still holds
  // a fringe of backdrop that would recolour as a ragged halo
  for (let pass = 0; pass < 3; pass++) {
    const e = new Uint8Array(N);
    for (let y = 1; y < H - 1; y++)
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x;
        if (m[i] && m[i - 1] && m[i + 1] && m[i - W] && m[i + W]) e[i] = 255;
      }
    m = e;
  }
  // Texture along the contour leaves spikes and pin-holes. A closing seals the
  // gaps, hole filling makes the piece solid, and the final erosion drops the
  // fringe of backdrop the flood left behind.
  const smooth = blurMask(m, 4);
  const seeded = new Uint8Array(N);
  for (let i = 0; i < N; i++) if (smooth[i] > 120) seeded[i] = 255;
  const closed = erodeMask(dilateMask(seeded, 3), 3);
  const hard = erodeMask(fillHolesMask(closed), 1);
  const soft = blurMask(hard, 2);

  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  const vals = [];
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (!hard[i]) continue;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
      vals.push(lum[i]);
    }
  vals.sort((a, b) => a - b);
  const lref = (vals[Math.floor(vals.length * 0.62)] || 220) / 255;
  const degraded = vals.length < N * 0.04 || (x1 - x0) < W * 0.15;
  return { mask: soft, hard, box: { x0, y0, x1, y1, w: x1 - x0 + 1, h: y1 - y0 + 1 }, lref, degraded, name: tpl };
}

/** Removes every mask blob that touches the frame, leaving the product island. */
function dropBorderBlobs(mask) {
  const N = W * H;
  const seen = new Uint8Array(N);
  const stack = [];
  for (let x = 0; x < W; x++) {
    stack.push(x, (H - 1) * W + x);
  }
  for (let y = 0; y < H; y++) {
    stack.push(y * W, y * W + W - 1);
  }
  while (stack.length) {
    const i = stack.pop();
    if (seen[i] || !mask[i]) continue;
    seen[i] = 1;
    const x = i % W;
    const y = (i / W) | 0;
    if (x > 0) stack.push(i - 1);
    if (x < W - 1) stack.push(i + 1);
    if (y > 0) stack.push(i - W);
    if (y < H - 1) stack.push(i + W);
  }
  const out = new Uint8Array(N);
  let area = 0;
  for (let i = 0; i < N; i++)
    if (mask[i] && !seen[i]) {
      out[i] = 255;
      area++;
    }
  return { m: out, area };
}

/** Least-squares quadratic surface through the pixels that are backdrop. */
const TERMS = 10;
function fitSurface(values) {
  const terms = (x, y) => {
    const xn = (x / W) * 2 - 1;
    const yn = (y / H) * 2 - 1;
    return [1, xn, yn, xn * xn, yn * yn, xn * yn, xn ** 3, yn ** 3, xn * xn * yn, xn * yn * yn];
  };
  const A = Array.from({ length: TERMS }, () => new Float64Array(TERMS + 1));
  let n = 0;
  // only the empty frame ring constrains the sweep; it is never product
  for (let y = 0; y < H; y += 2)
    for (let x = 0; x < W; x += 2) {
      const onRing = x < W * 0.13 || x > W * 0.87 || y < H * 0.07 || y > H * 0.95;
      if (!onRing) continue;
      const i = y * W + x;
      const t = terms(x, y);
      const v = values[i];
      n++;
      for (let r = 0; r < TERMS; r++) {
        for (let c = 0; c < TERMS; c++) A[r][c] += t[r] * t[c];
        A[r][TERMS] += t[r] * v;
      }
    }
  if (n < 200) return () => 200;
  for (let i = 0; i < TERMS; i++) {
    let p = i;
    for (let r = i + 1; r < TERMS; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
    const tmp = A[i];
    A[i] = A[p];
    A[p] = tmp;
    const d = A[i][i] || 1e-6;
    for (let c = i; c < TERMS + 1; c++) A[i][c] /= d;
    for (let r = 0; r < TERMS; r++) {
      if (r === i) continue;
      const f = A[r][i];
      if (!f) continue;
      for (let c = i; c < TERMS + 1; c++) A[r][c] -= f * A[i][c];
    }
  }
  const coef = A.map((r) => r[TERMS]);
  return (i) => {
    const t = terms(i % W, (i / W) | 0);
    let sum = 0;
    for (let k = 0; k < TERMS; k++) sum += coef[k] * t[k];
    return sum;
  };
}

/** Separable box blur for a float field. */
function blurFloat(src, radius) {
  const tmp = new Float32Array(W * H);
  const dst = new Float32Array(W * H);
  const r = Math.max(1, Math.round(radius));
  for (let y = 0; y < H; y++) {
    let sum = 0;
    let count = 0;
    for (let x = -r; x <= r; x++) {
      if (x >= 0 && x < W) {
        sum += src[y * W + x];
        count++;
      }
    }
    for (let x = 0; x < W; x++) {
      tmp[y * W + x] = sum / count;
      const add = x + r + 1;
      const rem = x - r;
      if (add < W) {
        sum += src[y * W + add];
        count++;
      }
      if (rem >= 0) {
        sum -= src[y * W + rem];
        count--;
      }
    }
  }
  for (let x = 0; x < W; x++) {
    let sum = 0;
    let count = 0;
    for (let y = -r; y <= r; y++) {
      if (y >= 0 && y < H) {
        sum += tmp[y * W + x];
        count++;
      }
    }
    for (let y = 0; y < H; y++) {
      dst[y * W + x] = sum / count;
      const add = y + r + 1;
      const rem = y - r;
      if (add < H) {
        sum += tmp[add * W + x];
        count++;
      }
      if (rem >= 0) {
        sum -= tmp[rem * W + x];
        count--;
      }
    }
  }
  return dst;
}

/** Separable box blur for an 8-bit mask. */
function blurMask(src, radius) {
  const tmp = new Uint8Array(W * H);
  const dst = new Uint8Array(W * H);
  const r = Math.max(1, Math.round(radius));
  for (let y = 0; y < H; y++) {
    let sum = 0;
    let count = 0;
    for (let x = -r; x <= r; x++) {
      if (x >= 0 && x < W) {
        sum += src[y * W + x];
        count++;
      }
    }
    for (let x = 0; x < W; x++) {
      tmp[y * W + x] = sum / count;
      const add = x + r + 1;
      const rem = x - r;
      if (add < W) {
        sum += src[y * W + add];
        count++;
      }
      if (rem >= 0) {
        sum -= src[y * W + rem];
        count--;
      }
    }
  }
  for (let x = 0; x < W; x++) {
    let sum = 0;
    let count = 0;
    for (let y = -r; y <= r; y++) {
      if (y >= 0 && y < H) {
        sum += tmp[y * W + x];
        count++;
      }
    }
    for (let y = 0; y < H; y++) {
      dst[y * W + x] = sum / count;
      const add = y + r + 1;
      const rem = y - r;
      if (add < H) {
        sum += tmp[add * W + x];
        count++;
      }
      if (rem >= 0) {
        sum -= tmp[rem * W + x];
        count--;
      }
    }
  }
  return dst;
}

/* -------------------------------------------------------------- colorising */

function colorize(out, base, maskInfo, c1) {
  const { lum } = base;
  const { mask, lref } = maskInfo;
  const C = hexToRgb(c1);
  const grey = (C[0] + C[1] + C[2]) / 3;
  // real garments are never pure chroma
  const col = C.map((v) => v * 0.88 + grey * 0.12);
  for (let i = 0; i < W * H; i++) {
    const a = mask[i] / 255;
    if (a <= 0) continue;
    const L = lum[i] / 255;
    const t = Math.pow(Math.max(0, L) / lref, 0.95);
    const k = 0.26 + 0.74 * t;
    let r = col[0] * k;
    let g = col[1] * k;
    let b = col[2] * k;
    // specular highlights keep their photographic punch
    if (L > lref) {
      const s = Math.min(1, ((L - lref) / Math.max(0.001, 1 - lref)) * 0.72);
      r += (252 - r) * s;
      g += (252 - g) * s;
      b += (252 - b) * s;
    }
    const o = i * 3;
    out[o] = Math.round(out[o] * (1 - a) + Math.min(255, r) * a);
    out[o + 1] = Math.round(out[o + 1] * (1 - a) + Math.min(255, g) * a);
    out[o + 2] = Math.round(out[o + 2] * (1 - a) + Math.min(255, b) * a);
  }
}

/* ----------------------------------------------------------------- artwork */

function motifSVG(key, accent, ink, seed) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100">${motif(key, {
    accent,
    ink,
    rand: rng(seed),
  })}</svg>`;
}

async function motifLayer(key, accent, ink, size, seed) {
  const { data, info } = await sharp(Buffer.from(motifSVG(key, accent, ink, seed)))
    .resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height, ch: info.channels };
}

/** Prints artwork so it sits in the fabric: warped by folds and shaded by light. */
function stamp(out, base, maskInfo, layer, box, opts = {}) {
  const { mask, hard, lref } = maskInfo;
  const { lum } = base;
  const opacity = opts.opacity ?? 0.94;
  const strength = opts.strength ?? 1;
  const tiles = opts.tiles ?? null;
  const ox = Math.round(box.x);
  const oy = Math.round(box.y);
  const scaleX = box.w / layer.w;
  const scaleY = box.h / layer.h;
  const blurLum = blurredLum(lum);
  const grad = (i) => {
    const x = i % W;
    const y = (i / W) | 0;
    const l = x > 0 ? blurLum[i - 1] : blurLum[i];
    const r = x < W - 1 ? blurLum[i + 1] : blurLum[i];
    const u = y > 0 ? blurLum[i - W] : blurLum[i];
    const d = y < H - 1 ? blurLum[i + W] : blurLum[i];
    return [(r - l) / 2, (d - u) / 2];
  };

  const amp = opts.warp ?? 2.6;
  const draw = (px, py, radius) => {
    for (let y = 0; y < layer.h; y++) {
      for (let x = 0; x < layer.w; x++) {
        const li = (y * layer.w + x) * layer.ch;
        let a = layer.data[li + 3];
        if (!a) continue;
        let bx = ox + x * scaleX;
        let by = oy + y * scaleY;
        if (bx < 0 || by < 0 || bx >= W || by >= H) continue;
        const bi = (Math.round(by) * W + Math.round(bx)) | 0;
        const [gx, gy] = grad(bi);
        // cloth folds nudge the ink by a pixel or two; letting the raw gradient
        // through would tear the artwork apart
        bx = Math.round(bx - Math.max(-3, Math.min(3, gx * amp * 0.55)));
        by = Math.round(by - Math.max(-3, Math.min(3, gy * amp * 0.55)));
        if (bx < 0 || by < 0 || bx >= W || by >= H) continue;
        const ti = by * W + bx;
        const ma = mask[ti] / 255;
        if (ma <= 0) continue;
        const L = lum[ti] / 255;
        const sh = 0.52 + 0.48 * Math.min(1.35, L / lref);
        const o = ti * 3;
        const op = (a / 255) * opacity * ma * strength;
        const inkR = Math.min(255, layer.data[li] * sh);
        const inkG = Math.min(255, layer.data[li + 1] * sh);
        const inkB = Math.min(255, layer.data[li + 2] * sh);
        out[o] = Math.round(out[o] * (1 - op) + inkR * op);
        out[o + 1] = Math.round(out[o + 1] * (1 - op) + inkG * op);
        out[o + 2] = Math.round(out[o + 2] * (1 - op) + inkB * op);
      }
    }
  };

  if (tiles) {
    const stepX = box.w;
    const stepY = box.h;
    for (let ty = 0, row = 0; ty < maskInfo.box.h + stepY; ty += stepY, row++) {
      for (let tx = (row % 2) * stepX * 0.5; tx < maskInfo.box.w + stepX; tx += stepX) {
        draw(box.x + tx, box.y + ty, box.w);
      }
    }
    return;
  }
  draw(0, 0, box.w);
}

let blurredCache = new Map();
function blurredLum(lum) {
  const key = lum;
  if (blurredCache.has(key)) return blurredCache.get(key);
  const r = 7;
  const tmp = new Float32Array(W * H);
  const outL = new Float32Array(W * H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      let s = 0;
      let c = 0;
      for (let d = -r; d <= r; d++) {
        const nx = x + d;
        if (nx < 0 || nx >= W) continue;
        s += lum[y * W + nx];
        c++;
      }
      tmp[y * W + x] = s / c;
    }
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      let s = 0;
      let c = 0;
      for (let d = -r; d <= r; d++) {
        const ny = y + d;
        if (ny < 0 || ny >= H) continue;
        s += tmp[ny * W + x];
        c++;
      }
      outL[y * W + x] = s / c;
    }
  blurredCache.set(key, outL);
  return outL;
}

/* -------------------------------------------------------------------- main */

if (process.argv.includes("--masks")) {
  const files = fs.readdirSync(TPL).filter((f) => f.endsWith(".jpg")).sort();
  const cols = 6;
  const tw = 150;
  const th = Math.round((tw * H) / W);
  const tiles = [];
  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    const base = await loadBase(f);
    const mi = maskFor(f.replace(".jpg", ""), base);
    const ov = Buffer.alloc(W * H * 3);
    for (let p = 0; p < W * H; p++) {
      const o = p * 3;
      const m = mi.hard[p] / 255;
      ov[o] = Math.round(base.data[o] * (1 - m * 0.55) + 255 * m * 0.55);
      ov[o + 1] = Math.round(base.data[o + 1] * (1 - m * 0.75));
      ov[o + 2] = Math.round(base.data[o + 2] * (1 - m * 0.75) + 40 * m * 0.4);
    }
    tiles.push({
      input: await sharp(ov, { raw: { width: W, height: H, channels: 3 } }).resize(tw, th).jpeg({ quality: 82 }).toBuffer(),
      left: (i % cols) * tw,
      top: Math.floor(i / cols) * th,
    });
  }
  await sharp({ create: { width: cols * tw, height: Math.ceil(files.length / cols) * th, channels: 3, background: "#111" } })
    .composite(tiles)
    .jpeg({ quality: 86 })
    .toFile("/tmp/mask-sheet.jpg");
  console.log(`mask sheet: ${files.length} templates -> /tmp/mask-sheet.jpg`);
  process.exit(0);
}

/** Products whose material should stay as photographed, with a printed colourway. */
const HARD = new Set([
  "mug",
  "glass",
  "tumbler",
  "bottle",
  "plate",
  "bowl",
  "board",
  "hamper",
  "cooler",
  "pen",
  "journal",
  "phone-case",
  "power-bank",
  "plush",
  "framed",
  "boot",
  "window",
  "wall",
  "sticker",
]);

/** Print position as a fraction of the frame for hard goods and signage. */
const IMG_BOX = {
  mug: [0.4, 0.54, 0.28],
  glass: [0.5, 0.55, 0.26],
  tumbler: [0.5, 0.56, 0.24],
  bottle: [0.5, 0.58, 0.22],
  plate: [0.5, 0.5, 0.46],
  bowl: [0.5, 0.52, 0.28],
  board: [0.5, 0.46, 0.4],
  hamper: [0.5, 0.48, 0.34],
  cooler: [0.5, 0.54, 0.3],
  pen: [0.5, 0.55, 0.11],
  journal: [0.5, 0.5, 0.32],
  "phone-case": [0.5, 0.5, 0.28],
  "power-bank": [0.5, 0.5, 0.24],
  plush: [0.5, 0.56, 0.24],
  framed: [0.5, 0.5, 0.46],
  boot: [0.5, 0.55, 0.22],
  sticker: [0.5, 0.5, 0.4],
  window: [0.5, 0.5, 0.58],
  wall: [0.5, 0.48, 0.58],
};

const onlyArg = process.argv.find((a) => a.startsWith("--only="));
const only = onlyArg ? onlyArg.split("=")[1] : null;
const limitArg = process.argv.find((a) => a.startsWith("--limit="));
const limit = limitArg ? Number(limitArg.split("=")[1]) : Infinity;

fs.mkdirSync(OUT, { recursive: true });

let written = 0;
for (const entry of rows) {
  const slug = slugOf(entry.name, entry.n);
  if (only && !slug.includes(only)) continue;
  if (written >= limit) break;

  const [, c1, , c2] = pickColorway(entry.n);
  const { tpl, mode, anchor } = resolve(entry);
  const file = `${tpl}.jpg`;
  if (!fs.existsSync(path.join(TPL, file))) {
    console.warn(`missing template ${file} for ${entry.name}`);
    continue;
  }
  const base = await loadBase(file);
  const maskInfo = maskFor(tpl, base);
  const out = Buffer.from(base.data);
  // if the photo could not be separated from its backdrop, keep the material and
  // print the colourway instead of risking a half-tinted product
  const hard = HARD.has(tpl) || maskInfo.degraded === true;

  // On cloth the print uses the garment's light/dark ink; on hard goods the
  // colorway is carried by the print itself, against the natural material.
  const ink = hard ? c1 : luminance(c1) > 0.62 ? "#23231f" : "#ffffff";

  let printBox;
  let stampInfo = maskInfo;
  let warp = 2.6;
  let layerSize;

  if (hard || mode === "surface") {
    const a = IMG_BOX[tpl] || [0.5, 0.5, 0.4];
    layerSize = Math.round(a[2] * W);
    printBox = { x: a[0] * W - layerSize / 2, y: a[1] * H - layerSize / 2, w: layerSize, h: layerSize };
    stampInfo = { mask: new Uint8Array(W * H).fill(255), hard: null, box: maskInfo.box, lref: 0.9 };
    warp = hard ? 0.5 : 0;
  } else {
    colorize(out, base, maskInfo, c1);
    const bw = maskInfo.box.w;
    const bh = maskInfo.box.h;
    const size = Math.max(40, Math.round(anchor[2] * Math.min(bw * 1.15, bh * 1.6)));
    const cx = maskInfo.box.x0 + anchor[0] * bw;
    const cy = maskInfo.box.y0 + anchor[1] * bh;
    layerSize = Math.min(size, 520);
    printBox = { x: cx - layerSize / 2, y: cy - layerSize / 2, w: layerSize, h: layerSize };
  }

  if (mode === "product" && entry.place === "allover" && !hard) {
    const tile = Math.max(90, Math.round(maskInfo.box.w * 0.2));
    const tiled = await motifLayer(entry.art, c2, ink, tile, entry.n * 17 + 3);
    stamp(out, base, stampInfo, tiled, { x: maskInfo.box.x0, y: maskInfo.box.y0, w: tile, h: tile }, { opacity: 0.86, tiles: true, warp });
  } else {
    const layer = await motifLayer(entry.art, c2, ink, Math.round(layerSize), entry.n * 31 + 7);
    stamp(out, base, stampInfo, layer, printBox, { opacity: hard ? 0.9 : 0.95, warp });
  }

  // glass highlights sit over applied vinyl so signage reads as printed on glass
  if (/window|glass door/.test(entry.name.toLowerCase())) {
    for (let i = 0; i < W * H; i++) {
      const o = i * 3;
      const l = base.lum[i] / 255;
      const hi = Math.max(0, l - 0.72) * 0.45;
      if (!hi) continue;
      out[o] = Math.round(out[o] * (1 - hi) + 250 * hi);
      out[o + 1] = Math.round(out[o + 1] * (1 - hi) + 250 * hi);
      out[o + 2] = Math.round(out[o + 2] * (1 - hi) + 248 * hi);
    }
  }

  await sharp(out, { raw: { width: W, height: H, channels: 3 } })
    .sharpen({ sigma: 0.7 })
    .webp({ quality: 88, effort: 5 })
    .toFile(path.join(OUT, `${slug}.webp`));

  written += 1;
  if (written % 20 === 0) console.log(`  ${written} rendered`);
}

console.log(`✓ ${written} photoreal catalog images in public/images/products/catalog`);
