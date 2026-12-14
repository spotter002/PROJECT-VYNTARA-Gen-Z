/** Builds prisma/catalog-300.json from scripts/catalog/*.tsv. */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const COLORWAYS = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/catalog/colorways.json"), "utf8"));

const CATEGORY_META = {
  "T-Shirts & Polos": { slug: "t-shirts-polos", order: 9, min: 1200, max: 1900 },
  "Hoodies, Sweats & Jackets": { slug: "hoodies-jackets", order: 10, min: 2600, max: 3900 },
  "Jerseys & Sports Kits": { slug: "jerseys-kits", order: 11, min: 1800, max: 2800 },
  "Trousers & Bottoms": { slug: "trousers-bottoms", order: 12, min: 1500, max: 2600 },
  Aprons: { slug: "aprons", order: 13, min: 1400, max: 2200 },
  "Uniforms & Work Outfits": { slug: "uniforms-workwear", order: 14, min: 1600, max: 3200 },
  "Caps & Headwear": { slug: "caps-headwear", order: 15, min: 800, max: 1400 },
  "Bags & Carry": { slug: "bags-carry", order: 16, min: 900, max: 2400 },
  "Footwear & Accessories": { slug: "footwear-accessories", order: 17, min: 1200, max: 3500 },
  "Window & Wall Advertising": { slug: "window-wall", order: 18, min: 1500, max: 6500 },
  "Cups, Plates & Umbrellas": { slug: "drinkware-dining", order: 19, min: 600, max: 2200 },
  Gifting: { slug: "gifting", order: 20, min: 900, max: 4500 },
};

const rows = ["part1", "part2", "part3"]
  .flatMap((p) => fs.readFileSync(path.join(ROOT, "scripts/catalog", `${p}.tsv`), "utf8").split("\n"))
  .filter((l) => l.trim())
  .map((line, index) => {
    const [name, category, art, place] = line.split("|").map((s) => s.trim());
    return { n: index + 1, name, category, art, place };
  });

const slugOf = (name, n) =>
  `${name
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}-${String(n).padStart(3, "0")}`;

const ART_PHRASE = {
  lion: "geometric lion mascot",
  arrows: "stacked arrow",
  crane: "origami crane",
  barcode: "barcode stripe",
  fan: "Art-Deco fan",
  sun: "cartoon sun",
  wordmark: "bold block wordmark",
  beads: "Maasai-inspired bead border",
  speech: "comic speech-bubble",
  falcon: "falcon outline",
  script: "hand-lettered signature",
  sunset: "travel-poster sunset",
  halftone: "halftone dot",
  crystals: "crystal shard",
  sharkteeth: "shark-tooth band",
  leaves: "botanical leaf",
  skull: "skull-and-roses",
  mountains: "mountain skyline",
  eagle: "eagle silhouette",
  shield: "crested shield",
  samurai: "original samurai heroine",
  robot: "original chibi robot",
  ninja: "original ninja",
  manga: "manga panel",
  speedlines: "speed-line",
  floral: "floral line-art",
  graffiti: "spray-paint tag",
  tribal: "tribal-geometry frame",
  topo: "topographic contour",
  rocket: "pixel-art rocket",
  mesh: "gradient mesh",
  hex: "honeycomb hexagon",
  airmail: "vintage airmail stripe",
  gear: "gear-and-wrench badge",
  splatter: "paint-splatter",
  cyberpunk: "original cyberpunk racer",
  dragon: "original dragon",
  triangles: "tessellated triangle",
  water: "rippling water reflection",
  monogram: "interlocking monogram",
  waves: "abstract wave line",
  smileys: "smiley-face grid",
  neon: "neon outline",
  planets: "orbiting planet",
  slogan: "underlined slogan",
  laurel: "vintage laurel wreath",
  cubes: "isometric cube lattice",
  colorblock: "diagonal color-block",
  lightning: "lightning bolt",
  pinstripe: "pinstripe",
  sash: "diagonal sash",
  hoops: "hooped band",
  city: "city skyline",
  chevron: "chevron zigzag",
  hills: "rolling-hills patchwork",
  glass: "shattered-glass",
  halved: "two-tone halved",
  magicalgirl: "original magical-girl character",
  swords: "crossed-swords crest",
  galaxy: "spiral galaxy",
  wolf: "original wolf warrior",
  stars: "star-and-moon scatter",
  checker: "checkered flag band",
  coffee: "coffee-bean",
  paw: "paw-print",
  adinkra: "Adinkra-inspired pattern",
  kawaii: "original kawaii mascot",
  spiritfox: "original spirit-fox",
  fox: "original fox mask",
  portrait: "manga portrait",
  dancer: "original street-dancer crew",
  chef: "original chef hero",
  schoolyard: "original schoolyard scene",
  mecha: "original mecha",
  seal: "circular stamp seal",
  woodgrain: "carved wood-grain",
  outlined: "outlined wordmark",
  cassette: "retro cassette",
  sunburst: "retro sunburst",
};

const SHIRT_SIZES = ["S", "M", "L", "XL"];

const data = rows.map((row) => {
  const meta = CATEGORY_META[row.category];
  if (!meta) throw new Error(`unknown category ${row.category}`);
  const colors = COLORWAYS[(row.n - 1) % 45];
  const span = meta.max - meta.min;
  const basePrice = Math.round((meta.min + ((row.n * 137) % span)) / 50) * 50;
  const slug = slugOf(row.name, row.n);
  const art = ART_PHRASE[row.art] ?? `${row.art} motif`;
  const wearable = /T-Shirts|Hoodies|Jerseys|Trousers|Aprons|Uniforms/.test(row.category);
  const variants = wearable
    ? SHIRT_SIZES.map((size, i) => ({ size, stock: 8 + ((row.n + i * 3) % 14) }))
    : [{ size: "One size", stock: 10 + (row.n % 20) }];
  return {
    n: row.n,
    name: row.name,
    slug,
    category: meta.slug,
    categoryName: row.category,
    image: `/images/products/catalog/${slug}.webp`,
    colorway: `${colors[0]} and ${colors[2]}`,
    description: `Custom-branded ${row.name.toLowerCase()} in ${colors[0]} and ${colors[2]}, finished with our ${art} artwork. Printed, pressed and quality-checked in-house by Vyntara — order one piece or a full team set.`,
    basePrice,
    compareAtPrice: Math.round((basePrice * 1.25) / 50) * 50,
    isCustomizable: true,
    isFeatured: row.n % 37 === 0,
    variants,
  };
});

fs.writeFileSync(path.join(ROOT, "prisma/catalog-300.json"), JSON.stringify(data, null, 1));
console.log(`✓ prisma/catalog-300.json (${data.length} products)`);
