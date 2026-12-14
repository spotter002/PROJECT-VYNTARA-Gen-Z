/**
 * Renders one 900x1125 WebP per catalog product.
 *
 * Each image is built from the product's own name, the colorway exactly as
 * listed in branded_merchandise_300_products.xlsx (45 repeating pairs), its
 * artwork motif and a scene-appropriate backdrop, so the shop's photography
 * always agrees with the catalog copy.
 *
 * Run: node scripts/generate-catalog-images.mjs [--only=slug]
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "public/images/products/catalog");

const rows = ["part1", "part2", "part3"]
  .flatMap((p) => fs.readFileSync(path.join(ROOT, "scripts/catalog", `${p}.tsv`), "utf8").split("\n"))
  .filter((l) => l.trim())
  .map((line, index) => {
    const [name, category, art, place] = line.split("|").map((s) => s.trim());
    return { n: index + 1, name, category, art, place };
  });

if (rows.length !== 300) throw new Error(`expected 300 rows, got ${rows.length}`);

/* ------------------------------------------------------------------ colors */

const COLORWAYS = [
  ["forest green", "#2f5d3a", "cream", "#f3e9d2"],
  ["teal", "#0f7b7b", "coral", "#ff6f5e"],
  ["royal purple", "#5b2a86", "silver", "#c9ccd3"],
  ["lime green", "#9bd10e", "black", "#171717"],
  ["navy", "#122a4b", "bright red", "#e02b2b"],
  ["charcoal", "#33363b", "neon green", "#7cff3f"],
  ["khaki", "#b8a37a", "rust", "#a34b23"],
  ["midnight blue", "#101c3a", "silver", "#c0c6cf"],
  ["scarlet", "#b3122f", "gold", "#d4a017"],
  ["mustard", "#d9a520", "lilac", "#b39ddb"],
  ["magenta", "#c2185b", "lime", "#c6ff00"],
  ["cobalt blue", "#1f4fd8", "white", "#f7f7f5"],
  ["blush pink", "#f2c6cf", "burgundy", "#6d1f33"],
  ["mint green", "#9fe3c7", "slate grey", "#5b6770"],
  ["maroon", "#6b1d24", "off-white", "#f2ede1"],
  ["terracotta", "#b85c3a", "sage", "#92a68a"],
  ["peach", "#f4a98a", "turquoise", "#1fb6b0"],
  ["sapphire", "#1740a8", "canary yellow", "#ffdf3d"],
  ["pine green", "#1f4d3a", "mustard", "#d9a520"],
  ["aqua", "#3fd0c9", "violet", "#6a3fb5"],
  ["wine red", "#7b1e2b", "sage", "#9aab8f"],
  ["petrol blue", "#1c4a5a", "peach", "#f2b392"],
  ["amber", "#d98e04", "deep teal", "#0b4f55"],
  ["mustard yellow", "#e0b019", "navy", "#14213d"],
  ["sunset orange", "#e8622c", "plum", "#5b2a4e"],
  ["olive", "#6b6b3a", "sand", "#d9c9a3"],
  ["electric blue", "#0a84ff", "magenta", "#d10f8a"],
  ["emerald", "#0f7a4d", "bronze", "#a9714b"],
  ["rose gold", "#b76e79", "ivory", "#f6efe3"],
  ["cherry red", "#c8102e", "cream", "#f5ead6"],
  ["tan", "#c19a6b", "black", "#141414"],
  ["bottle green", "#0b3d2e", "sky blue", "#8ecae6"],
  ["chalk white", "#f2f0ea", "fire red", "#d7261e"],
  ["fuchsia", "#d9027d", "charcoal", "#2f3237"],
  ["crimson red", "#a4102a", "charcoal", "#2b2e33"],
  ["jet black", "#101010", "gold", "#c9a227"],
  ["sky blue", "#7cc4e8", "tangerine", "#f28c28"],
  ["ivory", "#f3ead8", "chocolate brown", "#4a2c1d"],
  ["lavender", "#b7a6d9", "lemon yellow", "#f2e14c"],
  ["burnt orange", "#b5502a", "teal", "#1f6f6b"],
  ["ice blue", "#c3dbe8", "graphite", "#3a3f45"],
  ["coral pink", "#f08080", "forest green", "#1f4d3a"],
  ["heather grey", "#9aa0a6", "electric orange", "#ff5a1f"],
  ["stone grey", "#8c8f94", "cobalt", "#1f4fd8"],
  ["oatmeal", "#d9cdb8", "navy", "#152238"],
];

/* ------------------------------------------------------------------ scenes */

const SCENES = [
  { bg: ["#ddd9d2", "#c4bfb6"], floor: "#b8b2a8", prop: "concrete" },
  { bg: ["#e8e3db", "#cbbfae"], floor: "#a89a86", prop: "rail" },
  { bg: ["#2a2b2f", "#464a52"], floor: "#1c1d20", prop: "spot" },
  { bg: ["#cbbba4", "#9c8568"], floor: "#7d6650", prop: "suitcase" },
  { bg: ["#e9e6e1", "#d5cec3"], floor: "#bdb4a6", prop: "brick" },
  { bg: ["#d8b892", "#a97e54"], floor: "#8a6240", prop: "plank" },
  { bg: ["#e6d3ad", "#d3b787"], floor: "#c3a475", prop: "sand" },
  { bg: ["#dfe4d8", "#bcc9b4"], floor: "#9aab94", prop: "plant" },
  { bg: ["#efeeec", "#d7d5d2"], floor: "#c3c1bd", prop: "studio" },
  { bg: ["#f3e6d2", "#e3cba8"], floor: "#cfb185", prop: "loft" },
  { bg: ["#eeebe4", "#dcd6cb"], floor: "#cac3b6", prop: "pedestal" },
  { bg: ["#1d2330", "#3a2c46"], floor: "#141821", prop: "neon" },
  { bg: ["#e8e2d5", "#d2c7b3"], floor: "#b9ac96", prop: "shelf" },
  { bg: ["#c26a4a", "#9a4b33"], floor: "#7d3a26", prop: "terra" },
  { bg: ["#e6e0d8", "#cfc6ba"], floor: "#b7ad9f", prop: "bed" },
  { bg: ["#f4f4f2", "#e6e5e1"], floor: "#d8d6d1", prop: "sweep" },
  { bg: ["#f3dede", "#e3c8c8"], floor: "#d5b6b6", prop: "pastel" },
  { bg: ["#dfe8d8", "#b9cfae"], floor: "#a1bb95", prop: "garden" },
  { bg: ["#cfcac2", "#a8a29a"], floor: "#8d8780", prop: "graffiti" },
  { bg: ["#c9ae8a", "#a6845e"], floor: "#8b6c48", prop: "boxes" },
  { bg: ["#d8d8d8", "#b6b6b6"], floor: "#a0a0a0", prop: "ghost" },
  { bg: ["#22252a", "#3c4046"], floor: "#141619", prop: "gloss" },
  { bg: ["#d9cbb8", "#bda98f"], floor: "#a99275", prop: "wardrobe" },
  { bg: ["#cfd3d6", "#a9afb4"], floor: "#90969b", prop: "rack" },
  { bg: ["#d8c6a8", "#bda37c"], floor: "#a58a62", prop: "cork" },
  { bg: ["#eae7e0", "#d2cec5"], floor: "#bcb7ac", prop: "wire" },
  { bg: ["#e4e2dd", "#c9c6bf"], floor: "#b0aca3", prop: "marble" },
  { bg: ["#2c3e46", "#4f6a72"], floor: "#1d2b31", prop: "reflect" },
];

const pick = (arr, i) => arr[((i % arr.length) + arr.length) % arr.length];

/* ------------------------------------------------------------------ helpers */

function hexToRgb(hex) {
  const h = hex.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
function shade(hex, amt) {
  const [r, g, b] = hexToRgb(hex);
  return `#${[r + amt, g + amt, b + amt].map((c) => clamp(c).toString(16).padStart(2, "0")).join("")}`;
}
function luminance(hex) {
  const [r, g, b] = hexToRgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}
function mix(a, b, t) {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  return `#${A.map((c, i) => clamp(c + (B[i] - c) * t).toString(16).padStart(2, "0")).join("")}`;
}
function rng(seed) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let x = t;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* ---------------------------------------------------------------- logotype */
/* A tiny stroke font keeps wordmarks crisp without needing system fonts. */

const GLYPHS = {
  A: "M4 100 L30 0 L56 100 M13 66 H47",
  B: "M10 0 V100 H34 Q56 100 56 75 Q56 52 34 52 H10 M10 52 H36 Q58 52 58 26 Q58 0 36 0 H10",
  C: "M56 18 Q46 0 30 0 Q5 0 5 50 Q5 100 30 100 Q46 100 56 82",
  D: "M10 0 V100 H30 Q56 100 56 50 Q56 0 30 0 H10",
  E: "M56 0 H10 V100 H56 M10 50 H46",
  F: "M56 0 H10 V100 M10 50 H46",
  G: "M56 18 Q46 0 30 0 Q5 0 5 50 Q5 100 30 100 Q56 100 56 70 V56 H32",
  H: "M10 0 V100 M56 0 V100 M10 50 H56",
  I: "M30 0 V100",
  K: "M10 0 V100 M56 0 L10 56 M26 39 L58 100",
  L: "M10 0 V100 H56",
  M: "M5 100 V0 L30 62 L55 0 V100",
  N: "M5 100 V0 L55 100 V0",
  O: "M30 0 Q5 0 5 50 Q5 100 30 100 Q55 100 55 50 Q55 0 30 0 Z",
  P: "M10 100 V0 H36 Q58 0 58 28 Q58 56 36 56 H10",
  R: "M10 100 V0 H36 Q58 0 58 28 Q58 56 36 56 H10 M34 56 L58 100",
  S: "M56 15 Q46 0 28 0 Q8 0 8 24 Q8 48 32 50 Q56 52 56 76 Q56 100 30 100 Q12 100 4 85",
  T: "M0 0 H60 M30 0 V100",
  U: "M5 0 V70 Q5 100 30 100 Q55 100 55 70 V0",
  V: "M0 0 L30 100 L60 0",
  W: "M0 0 L14 100 L30 42 L46 100 L60 0",
  Y: "M0 0 L30 50 L60 0 M30 50 V100",
  ".": "M28 96 h4 v4 h-4 z",
  " ": "",
};

function vectorText(text, cx, top, size, color, { spacing = 0.12, weight = 0.17, skew = 0, align = "center" } = {}) {
  const chars = [...text];
  const advance = size * 0.62 + size * spacing;
  const total = advance * chars.length - size * spacing;
  const start = align === "center" ? cx - total / 2 : cx;
  const sw = Math.max(1.6, size * weight);
  const out = [];
  chars.forEach((ch, i) => {
    const g = GLYPHS[ch] ?? GLYPHS[ch.toUpperCase()];
    if (!g) return;
    const x = start + i * advance;
    out.push(`<path d="${g}" transform="translate(${x} ${top}) scale(${size / 100}) skewX(${skew})" fill="none" stroke="${color}" stroke-width="${(sw * 100) / size}" stroke-linecap="round" stroke-linejoin="round"/>`);
  });
  return out.join("");
}

/* ------------------------------------------------------------------ motifs */
/* Every motif draws inside a 100x100 box and is positioned by the caller. */

function motif(key, c) {
  const { accent, ink, rand } = c;
  const s = [];
  switch (key) {
    case "lion": {
      s.push(`<circle cx="50" cy="52" r="34" fill="${accent}"/>`);
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        s.push(`<path d="M${50 + Math.cos(a) * 30} ${52 + Math.sin(a) * 30} l${Math.cos(a) * 12} ${Math.sin(a) * 12} l${Math.cos(a + 2) * 8} ${Math.sin(a + 2) * 8} z" fill="${accent}"/>`);
      }
      s.push(`<circle cx="50" cy="52" r="23" fill="${ink}" opacity=".9"/>`);
      s.push(`<circle cx="42" cy="46" r="3" fill="${accent}"/><circle cx="58" cy="46" r="3" fill="${accent}"/>`);
      s.push(`<path d="M50 54 l-6 6 h12 z" fill="${accent}"/><path d="M44 64 q6 5 12 0" stroke="${accent}" stroke-width="2" fill="none"/>`);
      break;
    }
    case "arrows":
      for (let i = 0; i < 3; i++) {
        const x = 22 + i * 22;
        s.push(`<path d="M${x} 30 l14 18 -14 18" stroke="${i % 2 ? accent : ink}" stroke-width="8" fill="none" stroke-linecap="square"/>`);
        s.push(`<path d="M${x + 10} 48 h-12" stroke="${i % 2 ? accent : ink}" stroke-width="8"/>`);
      }
      break;
    case "crane":
      s.push(`<path d="M10 70 L46 26 L54 54 L88 36 L58 78 Z" fill="${accent}"/>`);
      s.push(`<path d="M46 26 L54 54 L44 60 Z" fill="${ink}" opacity=".85"/>`);
      s.push(`<path d="M46 26 L74 18 L60 30" stroke="${ink}" stroke-width="3" fill="none"/>`);
      break;
    case "barcode":
      for (let i = 0; i < 13; i++) {
        const w = 2 + (i % 3) * 2.5;
        s.push(`<rect x="${8 + i * 6.6}" y="${18 + (i % 2) * 6}" width="${w}" height="${64 - (i % 2) * 12}" fill="${i % 4 === 0 ? accent : ink}"/>`);
      }
      break;
    case "fan":
      for (let i = 0; i <= 8; i++) {
        const a = Math.PI + (i / 8) * Math.PI;
        s.push(`<path d="M50 84 L${50 + Math.cos(a) * 46} ${84 + Math.sin(a) * 46}" stroke="${i % 2 ? accent : ink}" stroke-width="${i % 2 ? 5 : 2}"/>`);
      }
      s.push(`<path d="M6 84 A44 44 0 0 1 94 84" stroke="${accent}" stroke-width="2" fill="none"/><path d="M16 84 A34 34 0 0 1 84 84" stroke="${ink}" stroke-width="2" fill="none"/>`);
      break;
    case "sun":
      s.push(`<circle cx="50" cy="48" r="24" fill="${accent}"/>`);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        s.push(`<path d="M${50 + Math.cos(a) * 30} ${48 + Math.sin(a) * 30} L${50 + Math.cos(a) * 42} ${48 + Math.sin(a) * 42}" stroke="${accent}" stroke-width="4" stroke-linecap="round"/>`);
      }
      s.push(`<rect x="30" y="42" width="40" height="10" rx="5" fill="${ink}"/><circle cx="41" cy="47" r="3.5" fill="${accent}"/><circle cx="59" cy="47" r="3.5" fill="${accent}"/>`);
      s.push(`<path d="M38 62 q12 10 24 0" stroke="${ink}" stroke-width="3" fill="none"/>`);
      break;
    case "wordmark":
      s.push(vectorText("VYNTARA", 50, 26, 24, ink, { spacing: 0.08, weight: 0.2 }));
      s.push(`<rect x="16" y="58" width="68" height="3" fill="${accent}"/>`);
      break;
    case "beads":
      for (let r = 0; r < 3; r++)
        for (let i = 0; i < 12; i++)
          s.push(`<circle cx="${6 + i * 8}" cy="${30 + r * 18 + (i % 2) * 3}" r="${3.4 - r * 0.4}" fill="${(i + r) % 3 ? accent : ink}"/>`);
      break;
    case "speech":
      s.push(`<path d="M6 12 h48 a6 6 0 0 1 6 6 v20 a6 6 0 0 1 -6 6 h-30 l-10 10 v-10 h-8 a6 6 0 0 1 -6 -6 v-20 a6 6 0 0 1 6 -6 z" fill="${accent}"/>`);
      s.push(`<path d="M40 56 h48 a5 5 0 0 1 5 5 v16 a5 5 0 0 1 -5 5 h-8 v9 l-9 -9 h-31 a5 5 0 0 1 -5 -5 v-16 a5 5 0 0 1 5 -5 z" fill="${ink}"/>`);
      break;
    case "falcon":
      s.push(`<path d="M50 22 C34 30 20 44 6 48 C22 52 34 52 44 50 L38 72 L50 62 L62 72 L56 50 C66 52 78 52 94 48 C80 44 66 30 50 22 Z" fill="${accent}"/>`);
      s.push(`<circle cx="50" cy="34" r="4" fill="${ink}"/>`);
      break;
    case "script":
      s.push(vectorText("VYNTARA", 47, 28, 25, ink, { spacing: 0.02, weight: 0.14, skew: -12 }));
      s.push(`<path d="M18 64 q32 14 64 0" stroke="${accent}" stroke-width="2.5" fill="none"/>`);
      break;
    case "sunset":
      s.push(`<circle cx="50" cy="42" r="20" fill="${accent}"/>`);
      for (let i = 0; i < 6; i++) s.push(`<rect x="${50 - (8 + i * 7)}" y="${58 + i * 6}" width="${(8 + i * 7) * 2}" height="3.5" fill="${i % 2 ? ink : accent}"/>`);
      break;
    case "halftone":
      for (let r = 0; r < 8; r++)
        for (let i = 0; i < 8; i++)
          s.push(`<circle cx="${8 + i * 12}" cy="${8 + r * 12}" r="${1 + ((r + i) % 4)}" fill="${accent}" opacity="${0.35 + ((r * i) % 5) * 0.12}"/>`);
      break;
    case "crystals":
      s.push(`<path d="M14 76 L34 18 L50 44 L64 12 L88 74 Z" fill="${accent}" opacity=".85"/>`);
      s.push(`<path d="M34 18 L50 44 L44 76 L14 76 Z" fill="${ink}" opacity=".55"/><path d="M64 12 L74 46 L88 74 L58 70 Z" fill="${ink}" opacity=".35"/>`);
      break;
    case "sharkteeth":
      for (let i = 0; i < 8; i++) s.push(`<path d="M${i * 12.5} ${58 + (i % 2) * 6} l6 22 l6 -22 z" fill="${i % 2 ? ink : accent}"/>`);
      s.push(`<rect x="0" y="48" width="100" height="8" fill="${accent}"/>`);
      break;
    case "leaves":
      for (let i = 0; i < 7; i++) {
        const a = -60 + i * 20;
        s.push(`<g transform="translate(50 50) rotate(${a})"><ellipse cx="0" cy="-24" rx="9" ry="24" fill="${i % 2 ? accent : ink}" opacity=".9"/></g>`);
      }
      break;
    case "skull":
      s.push(`<path d="M26 22 h48 a14 14 0 0 1 14 14 v18 a14 14 0 0 1 -14 14 h-4 v14 h-40 v-14 h-4 a14 14 0 0 1 -14 -14 v-18 a14 14 0 0 1 14 -14 z" fill="${accent}"/>`);
      s.push(`<circle cx="38" cy="42" r="9" fill="${ink}"/><circle cx="62" cy="42" r="9" fill="${ink}"/><path d="M46 62 h8 l-4 10 z" fill="${ink}"/>`);
      break;
    case "mountains":
      s.push(`<circle cx="72" cy="26" r="10" fill="${accent}"/>`);
      s.push(`<path d="M4 84 L30 34 L48 62 L62 26 L96 84 Z" fill="${ink}" opacity=".85"/>`);
      s.push(`<path d="M30 34 L42 52 L30 58 L18 52 Z" fill="#fff" opacity=".35"/>`);
      break;
    case "eagle":
      s.push(`<path d="M50 24 l6 10 26 -8 -18 18 30 4 -30 10 12 18 -26 -12 -26 12 12 -18 -30 -10 30 -4 -18 -18 26 8 z" fill="${accent}"/>`);
      s.push(`<path d="M50 24 l6 10 -6 40 -6 -40 z" fill="${ink}" opacity=".6"/>`);
      break;
    case "shield":
      s.push(`<path d="M50 8 L88 22 V52 C88 72 70 86 50 94 C30 86 12 72 12 52 V22 Z" fill="${accent}"/>`);
      s.push(`<path d="M50 20 L76 30 V52 C76 64 64 74 50 80 C36 74 24 64 24 52 V30 Z" fill="none" stroke="${ink}" stroke-width="3"/>`);
      s.push(`<path d="M32 48 l12 12 24 -24" stroke="${ink}" stroke-width="5" fill="none"/>`);
      break;
    case "samurai":
    case "magicalgirl":
    case "chef":
    case "dancer":
    case "schoolyard":
    case "cyberpunk":
      s.push(`<circle cx="${key === "schoolyard" ? 74 : 48}" cy="30" r="${key === "schoolyard" ? 14 : 18}" fill="${accent}" opacity=".9"/>`);
      s.push(`<path d="M36 94 C38 66 46 54 50 54 C54 54 62 66 64 94 Z" fill="${ink}"/>`);
      s.push(`<circle cx="50" cy="44" r="10" fill="${ink}"/>`);
      s.push(`<path d="M38 46 q12 -22 24 0" stroke="${accent}" stroke-width="4" fill="none"/>`);
      if (key === "samurai") s.push(`<path d="M62 52 L92 18" stroke="${accent}" stroke-width="4"/><path d="M60 56 l8 -2" stroke="${accent}" stroke-width="4"/>`);
      if (key === "magicalgirl") s.push(`<path d="M72 44 l4 -10 4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 z" fill="${accent}"/>`);
      if (key === "chef") s.push(`<ellipse cx="70" cy="52" rx="16" ry="7" fill="${accent}" transform="rotate(-25 70 52)"/><path d="M80 44 l14 -12" stroke="${ink}" stroke-width="4"/>`);
      if (key === "dancer") [0, 1, 2].forEach((i) => s.push(`<path d="M${14 + i * 6} 40 q14 ${i * 4} 28 0" stroke="${accent}" stroke-width="2" fill="none" opacity=".7"/>`));
      if (key === "schoolyard") for (let i = 0; i < 6; i++) s.push(`<rect x="${i * 17}" y="78" width="3" height="18" fill="${ink}" opacity=".5"/>`);
      if (key === "cyberpunk") for (let i = 0; i < 6; i++) s.push(`<rect x="${i * 16}" y="${86 - (i % 3) * 12}" width="10" height="${20 + (i % 3) * 12}" fill="${accent}" opacity=".5"/>`);
      break;
    case "robot":
    case "mecha":
      s.push(`<rect x="26" y="18" width="48" height="38" rx="8" fill="${accent}"/><rect x="34" y="32" width="32" height="14" rx="3" fill="${ink}"/>`);
      s.push(`<circle cx="42" cy="39" r="4" fill="${accent}"/><circle cx="58" cy="39" r="4" fill="${accent}"/>`);
      s.push(`<rect x="38" y="60" width="24" height="24" rx="4" fill="${ink}"/><path d="M50 18 v-10" stroke="${accent}" stroke-width="3"/><circle cx="50" cy="6" r="4" fill="${accent}"/>`);
      if (key === "mecha") for (let i = 0; i < 5; i++) s.push(`<rect x="${i * 20}" y="86" width="14" height="${14 - (i % 2) * 6}" fill="${ink}" opacity=".5"/>`);
      break;
    case "ninja":
      s.push(`<circle cx="68" cy="26" r="20" fill="${accent}" opacity=".85"/>`);
      s.push(`<path d="M34 94 C36 64 44 52 50 52 C56 52 64 64 66 94 Z" fill="${ink}"/>`);
      s.push(`<circle cx="50" cy="42" r="11" fill="${ink}"/><rect x="39" y="38" width="22" height="5" fill="${accent}"/>`);
      break;
    case "manga":
      for (let r = 0; r < 2; r++)
        for (let i = 0; i < 2; i++)
          s.push(`<rect x="${4 + i * 48}" y="${4 + r * 48}" width="44" height="44" fill="none" stroke="${accent}" stroke-width="2"/><path d="M${8 + i * 48} ${44 + r * 48} q18 -30 36 0" stroke="${ink}" stroke-width="1.5" fill="none"/>`);
      break;
    case "speedlines":
      for (let i = 0; i < 12; i++) s.push(`<path d="M${-10 + i * 9} 100 L${30 + i * 6} 0" stroke="${i % 3 ? accent : ink}" stroke-width="${i % 3 ? 2 : 4}" opacity=".8"/>`);
      break;
    case "floral":
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        s.push(`<ellipse cx="${50 + Math.cos(a) * 14}" cy="${44 + Math.sin(a) * 14}" rx="13" ry="8" fill="${accent}" transform="rotate(${(a * 180) / Math.PI} ${50 + Math.cos(a) * 14} ${44 + Math.sin(a) * 14})"/>`);
      }
      s.push(`<circle cx="50" cy="44" r="8" fill="${ink}"/><path d="M50 56 q-14 18 -6 34" stroke="${ink}" stroke-width="3" fill="none"/><ellipse cx="38" cy="78" rx="10" ry="5" fill="${accent}" transform="rotate(-30 38 78)"/>`);
      break;
    case "graffiti":
      s.push(`<path d="M12 72 q10 -38 36 -30 q26 8 12 26 q-12 16 26 6" stroke="${accent}" stroke-width="9" fill="none" stroke-linecap="round"/>`);
      s.push(`<path d="M16 34 q30 -22 58 -4" stroke="${ink}" stroke-width="4" fill="none"/>`);
      for (let i = 0; i < 9; i++) s.push(`<circle cx="${rand() * 100}" cy="${rand() * 100}" r="${1 + rand() * 3}" fill="${i % 2 ? accent : ink}" opacity=".7"/>`);
      break;
    case "tribal":
      s.push(`<path d="M50 6 L82 30 V70 L50 94 L18 70 V30 Z" fill="none" stroke="${accent}" stroke-width="4"/>`);
      s.push(`<path d="M50 20 L70 36 V64 L50 80 L30 64 V36 Z" fill="none" stroke="${ink}" stroke-width="3"/><path d="M50 34 l10 10 -10 10 -10 -10 z" fill="${accent}"/>`);
      break;
    case "topo":
      for (let i = 0; i < 6; i++) s.push(`<path d="M${6 + i * 4} ${26 + i * 6} q18 -14 32 0 q16 14 34 0 q14 -10 24 0" stroke="${i % 2 ? ink : accent}" stroke-width="2.5" fill="none" opacity=".9"/>`);
      break;
    case "rocket":
      s.push(`<path d="M50 10 C62 26 66 48 60 68 H40 C34 48 38 26 50 10 Z" fill="${accent}"/><circle cx="50" cy="38" r="7" fill="${ink}"/><path d="M40 58 L28 76 L40 72 Z" fill="${ink}"/><path d="M60 58 L72 76 L60 72 Z" fill="${ink}"/><path d="M44 68 h12 l-6 22 z" fill="${ink}" opacity=".8"/>`);
      break;
    case "mesh":
      for (let i = 0; i < 5; i++) s.push(`<circle cx="${15 + rand() * 70}" cy="${15 + rand() * 70}" r="${12 + rand() * 18}" fill="${i % 2 ? accent : ink}" opacity=".45"/>`);
      break;
    case "hex":
      for (let r = 0; r < 4; r++)
        for (let i = 0; i < 4; i++)
          s.push(`<path d="M${12 + i * 24 + (r % 2) * 12} ${10 + r * 22} l7 4 v8 l-7 4 -7 -4 v-8 z" fill="none" stroke="${i % 2 ? accent : ink}" stroke-width="2"/>`);
      break;
    case "airmail":
      for (let i = 0; i < 8; i++) s.push(`<path d="M${i * 14 - 6} 4 l-8 16" stroke="${i % 2 ? accent : ink}" stroke-width="6"/>`);
      s.push(`<rect x="0" y="78" width="100" height="16" fill="none" stroke="${accent}" stroke-width="4"/>`);
      break;
    case "gear":
      s.push(`<circle cx="44" cy="52" r="22" fill="none" stroke="${accent}" stroke-width="6"/>`);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        s.push(`<rect x="${44 + Math.cos(a) * 24 - 3}" y="${52 + Math.sin(a) * 24 - 3}" width="6" height="8" fill="${accent}" transform="rotate(${(a * 180) / Math.PI} ${44 + Math.cos(a) * 24} ${52 + Math.sin(a) * 24})"/>`);
      }
      s.push(`<circle cx="44" cy="52" r="7" fill="${ink}"/><path d="M66 30 l18 40" stroke="${ink}" stroke-width="7" stroke-linecap="round"/>`);
      break;
    case "splatter":
      for (let i = 0; i < 18; i++) s.push(`<circle cx="${rand() * 100}" cy="${rand() * 100}" r="${1.5 + rand() * 7}" fill="${i % 3 ? accent : ink}" opacity=".75"/>`);
      break;
    case "dragon":
      s.push(`<path d="M10 80 C28 70 22 40 44 34 C66 28 60 62 82 54 C92 50 92 34 86 24" stroke="${accent}" stroke-width="10" fill="none" stroke-linecap="round"/>`);
      s.push(`<path d="M86 24 l10 -8 -2 14 10 4 -14 4" fill="${ink}"/><path d="M44 34 l-10 -12 M46 33 l14 -12" stroke="${ink}" stroke-width="3"/>`);
      break;
    case "triangles":
      for (let r = 0; r < 4; r++)
        for (let i = 0; i < 4; i++) {
          const up = (i + r) % 2 === 0;
          const x = i * 25;
          const y = r * 25;
          s.push(`<path d="${up ? `M${x} ${y + 25} L${x + 12.5} ${y} L${x + 25} ${y + 25} Z` : `M${x} ${y} L${x + 25} ${y} L${x + 12.5} ${y + 25} Z`}" fill="${(i * 3 + r) % 3 ? accent : ink}" opacity=".8"/>`);
        }
      break;
    case "water":
      for (let i = 0; i < 6; i++) s.push(`<path d="M0 ${18 + i * 14} q14 -10 25 0 t25 0 t25 0 t25 0" stroke="${i % 2 ? accent : ink}" stroke-width="2.5" fill="none" opacity=".85"/>`);
      break;
    case "monogram":
      s.push(`<path d="M14 20 L38 80 L50 46 L62 80 L86 20" fill="none" stroke="${accent}" stroke-width="7" stroke-linejoin="round"/>`);
      s.push(`<path d="M14 82 h72" stroke="${ink}" stroke-width="3"/>`);
      break;
    case "waves":
      for (let i = 0; i < 7; i++) s.push(`<path d="M0 ${14 + i * 12} q20 -14 40 0 t40 0 t20 0" stroke="${i % 2 ? accent : ink}" stroke-width="${2 + (i % 3)}" fill="none"/>`);
      break;
    case "smileys":
      for (let r = 0; r < 3; r++)
        for (let i = 0; i < 4; i++) {
          s.push(`<circle cx="${12 + i * 25}" cy="${16 + r * 27}" r="10" fill="none" stroke="${i % 2 ? accent : ink}" stroke-width="2.5"/>`);
          s.push(`<circle cx="${8.5 + i * 25}" cy="${13 + r * 27}" r="1.4" fill="${i % 2 ? accent : ink}"/><circle cx="${15.5 + i * 25}" cy="${13 + r * 27}" r="1.4" fill="${i % 2 ? accent : ink}"/><path d="M${7 + i * 25} ${19 + r * 27} q5 4 10 0" stroke="${i % 2 ? accent : ink}" stroke-width="1.6" fill="none"/>`);
        }
      break;
    case "neon":
      s.push(vectorText("OPEN", 50, 34, 22, accent, { weight: 0.16 }));
      s.push(`<rect x="10" y="16" width="80" height="68" rx="8" fill="none" stroke="${ink}" stroke-width="2" opacity=".6"/>`);
      break;
    case "planets":
      s.push(`<circle cx="42" cy="42" r="18" fill="${accent}"/><ellipse cx="42" cy="42" rx="30" ry="8" fill="none" stroke="${ink}" stroke-width="2.5" transform="rotate(-20 42 42)"/>`);
      s.push(`<circle cx="78" cy="72" r="9" fill="${ink}"/><circle cx="22" cy="78" r="4" fill="${accent}"/>`);
      break;
    case "slogan":
      s.push(vectorText("BUILT TO", 50, 16, 13, ink, { weight: 0.22 }));
      s.push(vectorText("STAND OUT", 50, 38, 13, ink, { weight: 0.22 }));
      s.push(`<path d="M24 78 h52 M64 70 l12 8 -12 8" stroke="${accent}" stroke-width="4" fill="none"/>`);
      break;
    case "laurel":
      s.push(`<path d="M50 90 C30 74 24 50 34 22" stroke="${accent}" stroke-width="3" fill="none"/><path d="M50 90 C70 74 76 50 66 22" stroke="${accent}" stroke-width="3" fill="none"/>`);
      for (let i = 0; i < 5; i++) {
        s.push(`<ellipse cx="${32 + i * 2}" cy="${72 - i * 12}" rx="8" ry="4" fill="${ink}" transform="rotate(-40 ${32 + i * 2} ${72 - i * 12})"/>`);
        s.push(`<ellipse cx="${68 - i * 2}" cy="${72 - i * 12}" rx="8" ry="4" fill="${ink}" transform="rotate(40 ${68 - i * 2} ${72 - i * 12})"/>`);
      }
      s.push(`<text x="50" y="56" text-anchor="middle" font-family="Arial" font-size="18" font-weight="700" fill="${ink}">V</text>`);
      break;
    case "cubes":
      for (let r = 0; r < 2; r++)
        for (let i = 0; i < 2; i++) {
          const x = 12 + i * 38;
          const y = 10 + r * 38;
          s.push(`<path d="M${x} ${y + 12} l14 -10 14 10 v18 l-14 10 -14 -10 z" fill="none" stroke="${(i + r) % 2 ? accent : ink}" stroke-width="2.5"/>`);
        }
      break;
    case "colorblock":
      s.push(`<path d="M0 0 h62 L0 62 Z" fill="${accent}"/><path d="M100 100 H38 L100 38 Z" fill="${ink}" opacity=".8"/><path d="M100 0 L0 100" stroke="${accent}" stroke-width="4" opacity=".5"/>`);
      break;
    case "lightning":
      s.push(`<path d="M56 6 L22 56 H46 L38 94 L78 40 H54 Z" fill="${accent}" stroke="${ink}" stroke-width="2"/>`);
      break;
    case "pinstripe":
      for (let i = 0; i < 10; i++) s.push(`<rect x="${4 + i * 10}" y="0" width="${i % 3 === 0 ? 3 : 1.4}" height="100" fill="${i % 3 === 0 ? accent : ink}" opacity=".8"/>`);
      break;
    case "hoops":
      for (let i = 0; i < 5; i++) s.push(`<rect x="0" y="${8 + i * 18}" width="100" height="${i % 2 ? 9 : 5}" fill="${i % 2 ? accent : ink}" opacity=".85"/>`);
      break;
    case "city":
      s.push(`<path d="M0 100 V58 h12 v-18 h10 v30 h10 V44 h14 v22 h10 V28 h12 v50 h10 V52 h12 v24 h10 V38 h10 v62 z" fill="${ink}" opacity=".85"/>`);
      for (let i = 0; i < 12; i++) s.push(`<rect x="${4 + i * 8}" y="${50 + (i % 4) * 10}" width="3" height="3" fill="${accent}"/>`);
      break;
    case "chevron":
      for (let i = 0; i < 4; i++) s.push(`<path d="M0 ${20 + i * 20} l25 -16 25 16 25 -16 25 16" stroke="${i % 2 ? accent : ink}" stroke-width="6" fill="none"/>`);
      break;
    case "hills":
      s.push(`<circle cx="76" cy="24" r="10" fill="${accent}"/><path d="M0 66 q26 -30 50 0 q22 -22 50 -4 V100 H0 Z" fill="${ink}" opacity=".8"/><path d="M0 82 q30 -24 52 0 q24 -18 48 0 V100 H0 Z" fill="${accent}" opacity=".7"/>`);
      break;
    case "glass":
      s.push(`<path d="M4 6 L52 22 L46 54 L86 44 L96 96 L30 88 L40 58 L8 60 Z" fill="${accent}" opacity=".55"/>`);
      for (let i = 0; i < 5; i++) s.push(`<path d="M${52 + i * 2} 22 L${60 + i * 8} ${40 + i * 10}" stroke="${ink}" stroke-width="1.6"/>`);
      break;
    case "halved":
      s.push(`<path d="M0 0 h50 v100 H0 Z" fill="${accent}"/><path d="M50 0 h50 v100 H50 Z" fill="${ink}" opacity=".55"/>`);
      break;
    case "swords":
      s.push(`<path d="M14 86 L74 14 M86 86 L26 14" stroke="${accent}" stroke-width="7" stroke-linecap="round"/><path d="M20 62 L38 80 M80 62 L62 80" stroke="${ink}" stroke-width="5"/>`);
      s.push(`<circle cx="50" cy="52" r="12" fill="none" stroke="${ink}" stroke-width="3"/>`);
      break;
    case "galaxy":
      s.push(`<path d="M50 50 m0 -4 a4 4 0 1 1 -4 4 a12 12 0 1 1 12 -12 a24 24 0 1 1 -24 24 a36 36 0 1 0 36 -36" fill="none" stroke="${accent}" stroke-width="3"/>`);
      for (let i = 0; i < 14; i++) s.push(`<circle cx="${rand() * 100}" cy="${rand() * 100}" r="${0.8 + rand() * 1.8}" fill="${i % 2 ? accent : ink}"/>`);
      break;
    case "wolf":
      s.push(`<path d="M18 18 L38 40 L50 30 L62 40 L82 18 L78 62 L50 92 L22 62 Z" fill="${accent}"/><path d="M34 52 l8 4 -8 4 M66 52 l-8 4 8 4" stroke="${ink}" stroke-width="3" fill="none"/><path d="M50 66 l-6 8 h12 z" fill="${ink}"/>`);
      break;
    case "stars":
      for (let i = 0; i < 7; i++) {
        const x = 8 + rand() * 84;
        const y = 8 + rand() * 84;
        const r = 3 + rand() * 5;
        s.push(`<path d="M${x} ${y - r} L${x + r * 0.3} ${y - r * 0.3} L${x + r} ${y} L${x + r * 0.3} ${y + r * 0.3} L${x} ${y + r} L${x - r * 0.3} ${y + r * 0.3} L${x - r} ${y} L${x - r * 0.3} ${y - r * 0.3} Z" fill="${i % 2 ? accent : ink}"/>`);
      }
      s.push(`<path d="M70 26 a14 14 0 1 0 12 20 a12 12 0 0 1 -12 -20" fill="${accent}"/>`);
      break;
    case "checker":
      for (let r = 0; r < 3; r++)
        for (let i = 0; i < 10; i++)
          if ((i + r) % 2 === 0) s.push(`<rect x="${i * 10}" y="${20 + r * 20}" width="10" height="20" fill="${r === 1 ? ink : accent}"/>`);
      break;
    case "coffee":
      for (let r = 0; r < 3; r++)
        for (let i = 0; i < 3; i++)
          s.push(`<ellipse cx="${18 + i * 30}" cy="${20 + r * 28}" rx="9" ry="14" fill="${(i + r) % 2 ? accent : ink}" transform="rotate(${(i * 45 + r * 20) % 90} ${18 + i * 30} ${20 + r * 28})"/><path d="M${18 + i * 30} ${8 + r * 28} q2 14 0 28" stroke="${(i + r) % 2 ? ink : accent}" stroke-width="1.5" fill="none"/>`);
      break;
    case "paw":
      for (let k = 0; k < 2; k++) {
        const x = 26 + k * 46;
        const y = 30 + k * 32;
        s.push(`<ellipse cx="${x}" cy="${y + 10}" rx="13" ry="11" fill="${k ? ink : accent}"/>`);
        for (let i = 0; i < 4; i++) s.push(`<ellipse cx="${x - 15 + i * 10}" cy="${y - 8 + (i === 0 || i === 3 ? 4 : 0)}" rx="5" ry="6" fill="${k ? ink : accent}"/>`);
      }
      break;
    case "adinkra":
      s.push(`<path d="M50 8 l14 20 -14 20 -14 -20 z" fill="none" stroke="${accent}" stroke-width="4"/><path d="M50 48 v20 M26 76 q24 -14 48 0" stroke="${ink}" stroke-width="4" fill="none"/>`);
      s.push(`<circle cx="50" cy="30" r="4" fill="${ink}"/><path d="M30 60 h40" stroke="${accent}" stroke-width="3"/>`);
      break;
    case "kawaii":
      s.push(`<circle cx="50" cy="54" r="30" fill="${accent}"/><circle cx="40" cy="48" r="4" fill="${ink}"/><circle cx="60" cy="48" r="4" fill="${ink}"/><path d="M44 62 q6 6 12 0" stroke="${ink}" stroke-width="2.5" fill="none"/>`);
      s.push(`<path d="M22 30 l-6 -14 18 6 M78 30 l6 -14 -18 6" fill="${accent}"/><circle cx="30" cy="60" r="4" fill="#ff9db1" opacity=".8"/><circle cx="70" cy="60" r="4" fill="#ff9db1" opacity=".8"/>`);
      break;
    case "spiritfox":
      s.push(`<circle cx="66" cy="26" r="18" fill="${accent}" opacity=".9"/>`);
      s.push(`<path d="M18 24 L36 46 L50 34 L64 46 L82 24 L70 66 L50 90 L30 66 Z" fill="${ink}"/><path d="M34 52 l8 4 -8 4 M66 52 l-8 4 8 4" stroke="${accent}" stroke-width="2.5" fill="none"/>`);
      break;
    case "fox":
      s.push(`<path d="M20 16 L40 40 L50 30 L60 40 L80 16 L74 64 L50 88 L26 64 Z" fill="${accent}"/>`);
      s.push(`<path d="M36 50 h10 v6 h-10 z M54 50 h10 v6 h-10 z" fill="${ink}"/><path d="M50 68 l-5 6 h10 z" fill="${ink}"/>`);
      break;
    case "portrait":
      s.push(`<rect x="14" y="10" width="72" height="80" fill="none" stroke="${accent}" stroke-width="4"/><circle cx="50" cy="42" r="16" fill="${ink}"/><path d="M26 84 C28 62 38 56 50 56 C62 56 72 62 74 84 Z" fill="${ink}"/>`);
      for (let i = 0; i < 5; i++) s.push(`<circle cx="${20 + i * 6}" cy="${16 + i * 4}" r="1.5" fill="${accent}"/>`);
      break;
    case "seal":
      s.push(`<circle cx="50" cy="50" r="40" fill="none" stroke="${accent}" stroke-width="4"/><circle cx="50" cy="50" r="32" fill="none" stroke="${ink}" stroke-width="1.5" stroke-dasharray="3 4"/>`);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        s.push(`<path d="M${50 + Math.cos(a) * 26} ${50 + Math.sin(a) * 26} l2 4 -4 0 z" fill="${i % 2 ? accent : ink}"/>`);
      }
      s.push(vectorText("V", 50, 39, 22, ink, { weight: 0.2 }));
      break;
    case "woodgrain":
      for (let i = 0; i < 7; i++) s.push(`<path d="M4 ${10 + i * 12} q20 -8 44 0 t48 0" stroke="${i % 2 ? accent : ink}" stroke-width="${2 + (i % 3)}" fill="none" opacity=".8"/>`);
      break;
    case "outlined":
      s.push(vectorText("VYNTARA", 50, 30, 18, ink, { weight: 0.13 }));
      s.push(vectorText("CUSTOM CO.", 50, 64, 8, accent, { weight: 0.2 }));
      break;
    case "cassette":
      s.push(`<rect x="6" y="24" width="88" height="54" rx="6" fill="${accent}"/><rect x="16" y="34" width="68" height="22" rx="3" fill="${ink}" opacity=".8"/><circle cx="36" cy="45" r="7" fill="${accent}"/><circle cx="64" cy="45" r="7" fill="${accent}"/><circle cx="36" cy="45" r="2" fill="${ink}"/><circle cx="64" cy="45" r="2" fill="${ink}"/><path d="M30 66 h40 l6 8 h-52 z" fill="${ink}" opacity=".7"/>`);
      break;
    case "sunburst":
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        s.push(`<path d="M50 50 L${50 + Math.cos(a) * 60} ${50 + Math.sin(a) * 60}" stroke="${i % 2 ? accent : ink}" stroke-width="${i % 2 ? 6 : 2}"/>`);
      }
      s.push(`<circle cx="50" cy="50" r="14" fill="${ink}"/>`);
      break;
    default:
      for (let i = 0; i < 4; i++) {
        const x = 10 + rand() * 60;
        const y = 10 + rand() * 60;
        s.push(`<rect x="${x}" y="${y}" width="${12 + rand() * 30}" height="${12 + rand() * 30}" fill="${i % 2 ? accent : ink}" opacity=".75" transform="rotate(${rand() * 45} ${x} ${y})"/>`);
      }
  }
  return s.join("");
}

/* --------------------------------------------------------------- artwork box */

function artBox(kind, place) {
  const P = {
    chest: { x: 210, y: 215, w: 180, h: 180 },
    left: { x: 372, y: 178, w: 78, h: 78 },
    sleeve: { x: 70, y: 190, w: 82, h: 82 },
    back: { x: 185, y: 200, w: 230, h: 230 },
    pocket: { x: 258, y: 400, w: 86, h: 86 },
    leg: { x: 210, y: 420, w: 90, h: 90 },
    bib: { x: 235, y: 250, w: 130, h: 130 },
    front: { x: 230, y: 250, w: 140, h: 140 },
    brim: { x: 300, y: 300, w: 80, h: 80 },
    side: { x: 250, y: 220, w: 100, h: 100 },
    large: { x: 170, y: 200, w: 260, h: 260 },
  };
  if (kind === "mug") return { x: 200, y: 300, w: 160, h: 160 };
  if (kind === "bottle") return { x: 220, y: 280, w: 150, h: 200 };
  if (kind === "plate") return { x: 210, y: 250, w: 180, h: 180 };
  if (kind === "umbrella") return { x: 190, y: 240, w: 220, h: 160 };
  if (kind === "bag") return { x: 210, y: 290, w: 180, h: 150 };
  if (kind === "headwear") return { x: 260, y: 240, w: 100, h: 100 };
  if (kind === "decal") return { x: 170, y: 200, w: 260, h: 300 };
  if (kind === "box") return { x: 210, y: 290, w: 150, h: 150 };
  if (kind === "towel") return { x: 190, y: 260, w: 200, h: 180 };
  if (kind === "shoe") return { x: 200, y: 300, w: 140, h: 130 };
  if (kind === "sock") return { x: 210, y: 240, w: 130, h: 150 };
  if (kind === "framed") return { x: 200, y: 200, w: 200, h: 280 };
  if (kind === "plush") return { x: 210, y: 300, w: 150, h: 150 };
  if (kind === "small") return { x: 220, y: 260, w: 140, h: 140 };
  return P[place] ?? P.chest;
}

/* --------------------------------------------------------------- silhouettes */

function garmentPaths(kind, long) {
  // Local 600x700 box.
  const tee = `M160 100 C198 80 240 86 264 112 L300 90 L336 112 C360 86 402 80 440 100 L528 196 L488 250 L452 230 L452 600 Q300 624 148 600 L148 230 L112 250 L72 196 Z`;
  const teeLong = `M160 100 C198 80 240 86 264 112 L300 90 L336 112 C360 86 402 80 440 100 L556 200 L520 470 L486 470 L452 236 L452 600 Q300 624 148 600 L148 236 L114 470 L80 470 L44 200 Z`;
  if (kind === "polo" || kind === "jersey") return long ? teeLong : tee;
  if (kind === "tank")
    return `M150 110 Q210 76 244 110 L262 300 L262 660 Q300 676 338 660 L338 300 L356 110 Q390 76 450 110 L482 300 L470 688 Q300 708 130 688 L118 300 Z`;
  if (kind === "tee-crop")
    return `M160 100 C198 80 240 86 264 112 L300 90 L336 112 C360 86 402 80 440 100 L528 196 L488 250 L452 230 L452 470 Q300 494 148 470 L148 230 L112 250 L72 196 Z`;
  if (kind === "hoodie" || kind === "ziphoodie" || kind === "sweatshirt" || kind === "jacket" || kind === "vest")
    return `M156 104 C196 82 240 88 264 114 L300 92 L336 114 C360 88 404 82 444 104 L556 204 L520 470 L486 470 L452 240 L452 640 Q300 668 148 640 L148 240 L114 470 L80 470 L44 204 Z`;
  if (kind === "shorts")
    return `M150 210 Q300 190 450 210 L470 520 L340 520 L320 380 L280 380 L260 520 L130 520 Z`;
  if (kind === "pants")
    return `M170 160 Q300 142 430 160 L452 690 L330 690 L306 400 L294 400 L270 690 L148 690 Z`;
  if (kind === "skirt")
    return `M180 200 Q300 182 420 200 L540 660 Q300 700 60 660 Z`;
  if (kind === "dress")
    return `M180 120 Q300 100 420 120 L440 330 L500 660 Q300 700 100 660 L160 330 Z`;
  if (kind === "apron")
    return `M240 130 Q300 166 360 130 L372 210 L500 640 Q300 690 100 640 L228 210 Z`;
  if (kind === "overalls")
    return `M205 110 Q300 140 395 110 L460 180 L452 690 L330 690 L306 430 L294 430 L270 690 L148 690 L140 180 Z`;
  if (kind === "cap")
    return `M152 372 Q152 194 300 194 Q448 194 448 372 Z M118 372 Q300 342 482 372 Q508 404 482 430 Q300 446 118 430 Q92 404 118 372 Z`;
  if (kind === "beanie")
    return `M160 380 Q156 210 300 210 Q444 210 440 380 L440 470 H160 Z`;
  if (kind === "bucket")
    return `M170 360 Q170 200 300 200 Q430 200 430 360 Z M120 360 Q300 320 480 360 L520 430 Q300 480 80 430 Z`;
  if (kind === "visor")
    return `M150 380 Q150 300 300 300 Q450 300 450 380 L450 420 H150 Z M450 380 Q540 378 556 430 Q450 440 420 420 Z`;
  if (kind === "scarf") return `M200 160 Q300 120 400 160 L420 640 L360 640 L330 260 L300 640 L240 640 Z`;
  if (kind === "tote")
    return `M120 250 H480 L500 660 H100 Z`;
  if (kind === "backpack") return `M160 230 Q160 180 220 180 H380 Q440 180 440 230 V660 H160 Z`;
  if (kind === "duffel") return `M100 330 Q100 270 180 270 H420 Q500 270 500 330 V520 Q500 590 420 590 H180 Q100 590 100 520 Z`;
  if (kind === "sock") return `M210 160 H330 V470 Q330 560 400 560 Q450 560 450 600 Q450 660 380 660 Q200 660 200 510 Z`;
  if (kind === "shoe") return `M120 520 Q120 440 200 420 L300 400 Q340 360 390 400 L450 460 Q520 470 530 530 Q530 580 460 580 H160 Q120 580 120 520 Z`;
  if (kind === "mug") return `M170 250 H430 V510 Q430 580 360 580 H240 Q170 580 170 510 Z`;
  if (kind === "bottle") return `M240 160 Q240 140 260 140 H340 Q360 140 360 160 V210 Q380 230 380 270 V620 Q380 660 340 660 H260 Q220 660 220 620 V270 Q220 230 240 210 Z`;
  if (kind === "plate") return `M90 430 Q90 250 300 250 Q510 250 510 430 Q510 610 300 610 Q90 610 90 430 Z`;
  if (kind === "bowl") return `M100 380 Q100 620 300 620 Q500 620 500 380 Z`;
  if (kind === "umbrella") return `M100 420 Q100 190 300 190 Q500 190 500 420 Q460 400 420 420 Q380 440 340 420 Q300 400 260 420 Q220 440 180 420 Q140 400 100 420 Z`;
  if (kind === "decal") return `M140 120 H460 V600 H140 Z`;
  if (kind === "box") return `M150 300 H450 V620 H150 Z`;
  if (kind === "framed") return `M160 130 H440 V610 H160 Z`;
  if (kind === "towel") return `M120 260 H480 V560 H120 Z`;
  if (kind === "board") return `M100 200 H500 V560 Q500 600 460 600 H140 Q100 600 100 560 Z`;
  if (kind === "plush") return `M300 210 Q390 210 410 300 Q480 340 460 430 Q450 520 380 540 Q350 610 300 610 Q250 610 220 540 Q150 520 140 430 Q120 340 190 300 Q210 210 300 210 Z`;
  if (kind === "small") return `M180 240 H420 V560 H180 Z`;
  return tee;
}

function drawProduct(kind, c, artKey, place, long, idx) {
  const { c1, c2, ink, rand } = c;
  const gid = `g${idx}`;
  const shape = garmentPaths(kind, long);
  const dark = shade(c1, -38);
  const light = shade(c1, 26);
  const s = [];
  s.push(
    `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${light}"/><stop offset=".55" stop-color="${c1}"/><stop offset="1" stop-color="${dark}"/></linearGradient><clipPath id="c${idx}"><path d="${shape}"/></clipPath></defs>`
  );
  s.push(`<path d="${shape}" fill="url(#${gid})"/>`);
  if (kind === "framed") s.push(`<rect x="182" y="152" width="236" height="436" fill="#f7f2e7"/>`);

  // fabric shading
  s.push(`<g clip-path="url(#c${idx})"><ellipse cx="150" cy="400" rx="90" ry="300" fill="#000" opacity=".10"/><ellipse cx="470" cy="380" rx="70" ry="280" fill="#fff" opacity=".08"/></g>`);

  const b = artBox(kind, place);
  const scale = Math.min(b.w, b.h) / 100;

  if (place === "allover") {
    s.push(`<g clip-path="url(#c${idx})" opacity=".9">`);
    for (let r = 0; r < 4; r++)
      for (let i = 0; i < 3; i++)
        s.push(`<g transform="translate(${70 + i * 165} ${120 + r * 150}) scale(1.05)">${motif(artKey, c)}</g>`);
    s.push(`</g>`);
  } else if (kind === "decal") {
    s.push(`<rect x="140" y="120" width="320" height="480" fill="${mix("#cfe3ea", "#8fb3c0", 0.3)}" opacity=".55"/>`);
    s.push(`<rect x="140" y="120" width="320" height="480" fill="none" stroke="${shade(c2, -20)}" stroke-width="10"/>`);
    s.push(`<g clip-path="url(#c${idx})"><g transform="translate(${b.x} ${b.y}) scale(${Math.min(b.w, b.h) / 100})">${motif(artKey, c)}</g></g>`);
    s.push(`<path d="M150 150 l30 -20 M150 200 l50 -30" stroke="#fff" stroke-width="6" opacity=".35"/>`);
  } else {
    s.push(`<g clip-path="url(#c${idx})"><g transform="translate(${b.x} ${b.y}) scale(${scale})">${motif(artKey, { ...c, ink: luminance(c1) > 0.62 ? "#20201d" : "#ffffff", accent: c2 })}</g></g>`);
  }

  // trims + details per type
  const trim = (d, w = 8, col = c2) => s.push(`<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`);
  if (["tee", "tee-crop", "polo", "jersey", "hoodie", "ziphoodie", "sweatshirt", "jacket", "vest", "tank"].includes(kind)) {
    trim("M264 112 Q300 152 336 112", 11, c2);
    if (kind === "polo") {
      trim("M264 112 L300 172 L336 112", 3, ink);
      s.push(`<rect x="286" y="160" width="28" height="90" fill="${shade(c1, -14)}" opacity=".6"/><circle cx="300" cy="190" r="4" fill="${c2}"/><circle cx="300" cy="218" r="4" fill="${c2}"/>`);
    }
    if (kind === "ziphoodie" || kind === "jacket") trim("M300 150 V690", 4, shade(c2, -10));
    if (kind === "hoodie" || kind === "ziphoodie") {
      s.push(`<path d="M240 100 Q300 196 360 100 Q348 62 300 62 Q252 62 240 100 Z" fill="${shade(c1, -20)}"/>`);
      s.push(`<path d="M240 100 Q300 166 360 100" fill="none" stroke="${c2}" stroke-width="6"/>`);
      s.push(`<path d="M276 120 V220 M324 120 V220" stroke="${c2}" stroke-width="4"/>`);
      s.push(`<path d="M210 470 h180 v130 h-180 z" fill="none" stroke="${shade(c2, -5)}" stroke-width="4" opacity=".8"/>`);
    }
    if (kind === "tank") trim("M264 114 Q300 152 336 114", 8, c2);
    if (kind === "sweatshirt") {
      s.push(`<rect x="154" y="650" width="292" height="38" fill="${shade(c1, -16)}"/><rect x="154" y="650" width="292" height="38" fill="none" stroke="${c2}" stroke-width="4" opacity=".5"/>`);
    }
  }
  if (kind === "pants" || kind === "shorts" || kind === "overalls") {
    s.push(`<rect x="160" y="160" width="280" height="34" fill="${shade(c1, -18)}"/><rect x="160" y="160" width="280" height="34" fill="none" stroke="${c2}" stroke-width="3" opacity=".5"/>`);
    trim("M300 200 V690", 3, shade(c1, -30));
  }
  if (kind === "skirt") trim("M180 205 Q300 188 420 205", 10, c2);
  if (kind === "dress") trim("M180 125 Q300 106 420 125", 10, c2);
  if (kind === "apron") {
    trim("M300 140 V250", 6, c2);
    trim("M246 136 Q300 176 354 136", 7, c2);
    s.push(`<path d="M225 360 h150" stroke="${c2}" stroke-width="6" opacity=".7"/>`);
  }
  if (kind === "cap") {
    trim("M150 360 Q300 330 450 360", 8, c2);
    s.push(`<path d="M300 190 V360" stroke="${shade(c1, -24)}" stroke-width="2" opacity=".6"/>`);
    s.push(`<circle cx="300" cy="196" r="9" fill="${c2}"/>`);
  }
  if (kind === "beanie") {
    s.push(`<rect x="160" y="420" width="280" height="70" fill="${shade(c1, -16)}"/><rect x="160" y="420" width="280" height="70" fill="none" stroke="${c2}" stroke-width="4" opacity=".6"/>`);
  }
  if (kind === "bucket") trim("M120 400 Q300 450 480 400", 10, c2);
  if (kind === "visor") trim("M150 400 H450", 10, c2);
  if (kind === "tote" || kind === "backpack" || kind === "duffel") {
    if (kind === "tote") {
      trim("M190 250 Q190 120 300 120 Q410 120 410 250", 16, shade(c1, -24));
      trim("M120 250 H480", 8, c2);
    }
    if (kind === "backpack") {
      trim("M230 190 Q230 110 300 110 Q370 110 370 190", 16, shade(c1, -24));
      s.push(`<rect x="200" y="470" width="200" height="120" rx="12" fill="${shade(c1, -18)}"/><rect x="200" y="470" width="200" height="120" rx="12" fill="none" stroke="${c2}" stroke-width="3" opacity=".6"/>`);
      s.push(`<path d="M300 480 V590" stroke="${c2}" stroke-width="4"/>`);
    }
    if (kind === "duffel") {
      trim("M220 270 Q300 180 380 270", 16, shade(c1, -24));
      s.push(`<rect x="100" y="420" width="400" height="10" fill="${shade(c1, -22)}"/>`);
    }
  }
  if (kind === "mug") {
    s.push(`<path d="M430 300 q90 0 90 80 q0 80 -90 80" fill="none" stroke="${c2}" stroke-width="26"/>`);
    s.push(`<ellipse cx="300" cy="252" rx="128" ry="18" fill="${shade(c1, -16)}"/><ellipse cx="300" cy="252" rx="108" ry="12" fill="${shade(c1, -45)}"/>`);
  }
  if (kind === "bottle") {
    s.push(`<rect x="258" y="112" width="84" height="40" rx="10" fill="${c2}"/><rect x="244" y="210" width="112" height="18" fill="${shade(c1, -20)}"/>`);
    s.push(`<rect x="254" y="330" width="92" height="170" fill="${shade(c1, -12)}" opacity=".55"/>`);
  }
  if (kind === "plate") {
    s.push(`<ellipse cx="300" cy="430" rx="185" ry="150" fill="none" stroke="${c2}" stroke-width="12" opacity=".8"/>`);
    s.push(`<ellipse cx="300" cy="430" rx="150" ry="118" fill="none" stroke="${shade(c1, -28)}" stroke-width="3" opacity=".6"/>`);
  }
  if (kind === "bowl") s.push(`<ellipse cx="300" cy="382" rx="196" ry="26" fill="${shade(c1, -20)}"/>`);
  if (kind === "umbrella") {
    s.push(`<path d="M300 420 V690 q0 40 34 40 q20 0 22 -22" fill="none" stroke="${shade(c1, -30)}" stroke-width="12"/>`);
    s.push(`<path d="M300 190 V420" stroke="${shade(c1, -30)}" stroke-width="4"/>`);
  }
  if (kind === "shoe") {
    s.push(`<path d="M120 540 Q120 470 200 450 L300 430 Q340 390 390 430 L450 486" fill="none" stroke="${c2}" stroke-width="12"/>`);
    s.push(`<path d="M150 582 H470" stroke="${shade(c1, -40)}" stroke-width="14"/>`);
    for (let i = 0; i < 4; i++) s.push(`<path d="M${250 + i * 30} 440 l10 30" stroke="${c2}" stroke-width="5"/>`);
  }
  if (kind === "sock") {
    s.push(`<rect x="210" y="150" width="120" height="44" fill="${c2}"/><rect x="210" y="150" width="120" height="44" fill="none" stroke="${shade(c1, -30)}" stroke-width="3" opacity=".5"/>`);
  }
  if (kind === "framed") {
    s.push(`<rect x="160" y="130" width="280" height="480" fill="none" stroke="${shade(c1, -28)}" stroke-width="26"/><rect x="160" y="130" width="280" height="480" fill="none" stroke="${c2}" stroke-width="4" opacity=".65"/>`);
  }
  if (kind === "decal") {
    s.push(`<rect x="140" y="120" width="320" height="480" fill="none" stroke="${shade(c1, -22)}" stroke-width="14"/>`);
  }
  if (kind === "box") {
    s.push(`<rect x="150" y="300" width="300" height="320" fill="${c1}"/><rect x="150" y="300" width="300" height="60" fill="${shade(c1, -18)}"/>`);
    s.push(`<rect x="280" y="300" width="40" height="320" fill="${c2}"/><rect x="150" y="400" width="300" height="30" fill="${c2}" opacity=".9"/>`);
    s.push(`<path d="M300 300 q-60 -50 -14 -70 q34 -12 14 70 q20 -82 54 -70 q46 20 -54 70" fill="${c2}"/>`);
  }
  if (kind === "towel") {
    s.push(`<rect x="120" y="260" width="360" height="300" fill="url(#${gid})"/><path d="M120 380 H480 M120 470 H480" stroke="${shade(c1, -22)}" stroke-width="6"/>`);
    s.push(`<rect x="120" y="260" width="360" height="300" fill="none" stroke="${c2}" stroke-width="8" opacity=".8"/>`);
  }
  if (kind === "plush") {
    s.push(`<circle cx="235" cy="250" r="36" fill="${shade(c1, -12)}"/><circle cx="365" cy="250" r="36" fill="${shade(c1, -12)}"/>`);
    s.push(`<circle cx="265" cy="380" r="10" fill="${ink}"/><circle cx="335" cy="380" r="10" fill="${ink}"/><path d="M300 405 l-8 12 h16 z" fill="${ink}"/>`);
  }
  if (kind === "board") s.push(`<rect x="100" y="200" width="400" height="360" rx="24" fill="none" stroke="${shade(c1, -25)}" stroke-width="10"/>`);
  if (kind === "small") s.push(`<rect x="180" y="240" width="240" height="320" rx="12" fill="none" stroke="${c2}" stroke-width="8" opacity=".7"/>`);
  return s.join("");
}

/* ----------------------------------------------------------------- products */

function kindOf(name) {
  const n = name.toLowerCase();
  if (/apron/.test(n)) return "apron";
  if (/coverall|dungaree|overalls|jumpsuit|boiler suit/.test(n)) return "overalls";
  if (/pinafore|netball dress/.test(n)) return "dress";
  if (/skirt|culottes/.test(n)) return "skirt";
  if (/joggers|sweatpants|trousers|pants|jeans|leggings/.test(n)) return "pants";
  if (/shorts/.test(n)) return "shorts";
  if (/jersey|kit|training top|warm-up|singlet/.test(n) && !/socks|shorts/.test(n)) return "jersey";
  if (/polo|cricket/.test(n)) return "polo";
  if (/hoodie|poncho/.test(n)) return /zip/.test(n) ? "ziphoodie" : "hoodie";
  if (/sweatshirt|sweater|fleece|quarter-zip|half-zip|toque/.test(n) && !/jacket|hoodie/.test(n)) return "sweatshirt";
  if (/jacket|windbreaker|bomber|coat|blazer|raincoat/.test(n)) return "jacket";
  if (/vest|bib/.test(n)) return "vest";
  if (/tank|sleeveless/.test(n)) return "tank";
  if (/tee|t-shirt|henley|shirt/.test(n)) return "tee";
  if (/cap|hat|beanie|beret|visor/.test(n)) {
    if (/beanie/.test(n)) return "beanie";
    if (/bucket|sun hat|beret|ivy|trapper|toque/.test(n)) return "bucket";
    if (/visor/.test(n)) return "visor";
    return "cap";
  }
  if (/scarf|bandana|gaiter|headband|sweatband|tie/.test(n)) return "scarf";
  if (/backpack|sack|duffel|bag|tote|shopper|pouch|sleeve|fanny|messenger|lanyard|hamper/.test(n)) return "tote";
  if (/sock/.test(n)) return "sock";
  if (/sneaker|sandal|flip flop|slipper|clog|boot|shoe/.test(n)) return "shoe";
  if (/mug|cup|tumbler|glass|flask|bottle|jar|pitcher|shaker|koozie|opener/.test(n)) return "mug";
  if (/plate|platter|board|tray/.test(n)) return "plate";
  if (/bowl|bucket|basket|box|cooler|organiser/.test(n)) return "box";
  if (/umbrella|parasol/.test(n)) return "umbrella";
  if (/decal|sticker|film|sign|wrap|mural|graphic|band/.test(n)) return "decal";
  if (/towel|blanket|napkin|placemat|mat|cushion/.test(n)) return "towel";
  if (/framed/.test(n)) return "framed";
  if (/plush|mascot/.test(n)) return "plush";
  if (/pen|keychain|journal/.test(n)) return "small";
  return "tee";
}

/* -------------------------------------------------------------------- scene */

function sceneFor(idx) {
  const s = pick(SCENES, idx * 7 + 3);
  return s;
}

function drawScene(scene, c, idx) {
  const s = [];
  const [a, b] = scene.bg;
  s.push(`<defs><linearGradient id="bg${idx}" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
  <filter id="grain${idx}"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="n"/><feColorMatrix in="n" type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope="0.055"/></feComponentTransfer></filter>
  <radialGradient id="vig${idx}" cx=".5" cy=".42" r=".8"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></radialGradient>
  <filter id="soft${idx}"><feGaussianBlur stdDeviation="22"/></filter></defs>`);
  s.push(`<rect width="900" height="1125" fill="url(#bg${idx})"/>`);
  // floor
  s.push(`<path d="M0 900 Q450 860 900 900 V1125 H0 Z" fill="${scene.floor}" opacity=".55"/>`);
  s.push(`<path d="M0 900 Q450 860 900 900" stroke="#fff" stroke-opacity=".18" stroke-width="3" fill="none"/>`);
  // prop silhouettes
  const p = scene.prop;
  if (p === "plant") {
    s.push(`<g opacity=".55" fill="${mix(scene.floor, "#2f4a30", 0.55)}"><path d="M60 900 Q30 760 90 700 Q120 800 100 900 Z"/><path d="M100 900 Q70 740 150 690 Q160 800 130 900 Z"/><path d="M120 900 Q120 760 200 730 Q180 830 150 900 Z"/></g>`);
  } else if (p === "rail") {
    s.push(`<g opacity=".4" stroke="${mix(scene.floor, "#000", 0.5)}" stroke-width="10" fill="none"><path d="M40 260 H860"/><path d="M120 260 V980"/><path d="M790 260 V980"/></g>`);
  } else if (p === "boxes") {
    s.push(`<g opacity=".5"><rect x="40" y="690" width="190" height="210" fill="${mix(scene.floor, "#8b6b45", 0.5)}"/><rect x="680" y="730" width="180" height="170" fill="${mix(scene.floor, "#8b6b45", 0.45)}"/><path d="M40 760 H230 M680 800 H860" stroke="#000" stroke-opacity=".2" stroke-width="4"/></g>`);
  } else if (p === "brick") {
    s.push(`<g opacity=".18" stroke="#fff" stroke-width="2">${Array.from({ length: 9 }, (_, r) => `<path d="M0 ${140 + r * 90} H900"/>`).join("")}${Array.from({ length: 10 }, (_, i) => `<path d="M${i * 100} 140 V1040"/>`).join("")}</g>`);
  } else if (p === "neon") {
    s.push(`<g opacity=".5" filter="url(#soft${idx})"><ellipse cx="160" cy="340" rx="90" ry="220" fill="#ff3d7f"/><ellipse cx="740" cy="520" rx="80" ry="200" fill="#33f0ff"/></g>`);
  } else if (p === "sand") {
    s.push(`<g opacity=".35" stroke="${mix(scene.floor, "#000", 0.2)}" stroke-width="2">${Array.from({ length: 7 }, (_, i) => `<path d="M0 ${940 + i * 26} q220 -18 450 0 t450 0"/>`).join("")}</g>`);
  } else if (p === "marble") {
    s.push(`<g opacity=".3" stroke="${mix(scene.floor, "#000", 0.3)}" stroke-width="2" fill="none"><path d="M0 300 Q220 380 300 640 T900 980"/><path d="M200 0 Q300 300 640 420 T980 760"/></g>`);
  } else if (p === "plank") {
    s.push(`<g opacity=".3" stroke="#000" stroke-opacity=".3" stroke-width="3">${Array.from({ length: 5 }, (_, i) => `<path d="M0 ${330 + i * 130} H900"/>`).join("")}</g>`);
  }
  return s.join("");
}

/* ---------------------------------------------------------------------- main */

function renderSVG(entry, idx) {
  const cw = pick(COLORWAYS, idx - 1);
  const [, c1, c2name, c2] = cw;
  void c2name;
  const scene = sceneFor(idx);
  const rand = rng(idx * 9176 + 13);
  const kind = kindOf(entry.name);
  const long = /jacket|hoodie|sweatshirt|long|quarter|half|coat/i.test(entry.name);
  const ink = luminance(c1) > 0.62 ? "#23231f" : "#ffffff";
  const artKey = entry.art;
  const product = drawProduct(kind, { c1, c2, ink, rand }, artKey, entry.place, long, idx);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1125" viewBox="0 0 900 1125">
  ${drawScene(scene, { c1, c2 }, idx)}
  <ellipse cx="450" cy="925" rx="255" ry="42" fill="#000" opacity=".22" filter="url(#soft${idx})"/>
  <g transform="translate(150 200)">
    ${product}
  </g>
  <rect width="900" height="1125" fill="url(#vig${idx})"/>
  <rect width="900" height="1125" filter="url(#grain${idx})" opacity=".6"/>
</svg>`;
}

/* --------------------------------------------------------------------- write */

fs.mkdirSync(OUT, { recursive: true });
const onlyArg = process.argv.find((a) => a.startsWith("--only="));
const only = onlyArg ? onlyArg.split("=")[1] : null;

const slugOf = (name, n) =>
  `${name
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}-${String(n).padStart(3, "0")}`;

let written = 0;
for (const entry of rows) {
  const slug = slugOf(entry.name, entry.n);
  if (only && !slug.includes(only)) continue;
  const svg = renderSVG(entry, entry.n);
  const file = path.join(OUT, `${slug}.webp`);
  await sharp(Buffer.from(svg)).webp({ quality: 86 }).toFile(file);
  written += 1;
  if (written % 25 === 0) console.log(`  ${written} rendered`);
}
console.log(`✓ ${written} catalog images in public/images/products/catalog`);
