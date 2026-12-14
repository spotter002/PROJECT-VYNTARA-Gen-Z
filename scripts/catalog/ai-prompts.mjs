/**
 * Builds one image-generation prompt per catalog product.
 *
 * The images are produced by a text-to-image model (not composited), so the
 * prompt has to describe the physical product, its colourway, the print and
 * how the ink sits in/on the material, plus a consistent studio setup.
 *
 *   node scripts/catalog/ai-prompts.mjs            # writes scripts/catalog/ai-prompts.json
 *   node scripts/catalog/ai-prompts.mjs --print 3  # prints the first 3 prompts
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const COLORWAYS = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/catalog/colorways.json"), "utf8"));

const rows = ["part1", "part2", "part3"]
  .flatMap((p) => fs.readFileSync(path.join(ROOT, "scripts/catalog", `${p}.tsv`), "utf8").split("\n"))
  .filter((l) => l.trim())
  .map((line, index) => {
    const [name, category, art, place] = line.split("|").map((s) => s.trim());
    return { n: index + 1, name, category, art, place: place || "front" };
  });

const ART_PHRASE = {
  lion: "geometric polygon lion mascot",
  arrows: "stacked bold arrow",
  crane: "origami crane",
  barcode: "barcode stripe",
  fan: "Art-Deco fan",
  sun: "retro cartoon sun",
  beads: "Maasai-inspired bead border",
  speech: "comic speech bubble",
  falcon: "falcon outline",
  sunset: "travel-poster sunset",
  halftone: "halftone dot gradient",
  crystals: "crystal shard",
  sharkteeth: "shark-tooth band",
  leaves: "botanical leaf",
  skull: "skull",
  mountains: "mountain skyline",
  eagle: "eagle silhouette",
  shield: "crested shield",
  samurai: "original samurai heroine illustration",
  robot: "original chibi robot",
  ninja: "original ninja character",
  manga: "manga panel",
  speedlines: "speed-line graphic",
  floral: "floral line-art",
  graffiti: "spray-paint tag",
  tribal: "tribal-geometry frame",
  topo: "topographic contour line",
  rocket: "pixel-art rocket",
  mesh: "gradient mesh",
  hex: "honeycomb hexagon",
  airmail: "vintage airmail stripe",
  gear: "gear-and-wrench badge",
  splatter: "paint splatter",
  cyberpunk: "original cyberpunk racer illustration",
  dragon: "original dragon illustration",
  triangles: "tessellated triangle",
  water: "rippling water-reflection line pattern",
  monogram: "interlocking monogram",
  waves: "abstract wave line",
  smileys: "smiley-face grid",
  planets: "orbiting planet",
  laurel: "vintage laurel wreath",
  cubes: "isometric cube lattice",
  colorblock: "diagonal colour-block",
  lightning: "lightning bolt",
  pinstripe: "pinstripe",
  sash: "diagonal sash",
  hoops: "hooped band",
  city: "city skyline",
  chevron: "chevron zigzag",
  hills: "rolling-hills patchwork",
  glass: "shattered-glass shard",
  halved: "two-tone halved panel",
  magicalgirl: "original magical-girl character illustration",
  swords: "crossed-swords crest",
  galaxy: "spiral galaxy",
  wolf: "original wolf warrior illustration",
  stars: "star-and-moon scatter",
  checker: "checkered flag band",
  coffee: "coffee-bean pattern",
  paw: "paw-print pattern",
  adinkra: "Adinkra-inspired pattern",
  kawaii: "original kawaii mascot",
  spiritfox: "original spirit-fox illustration",
  fox: "original fox mask",
  portrait: "manga portrait illustration",
  dancer: "original street-dancer crew illustration",
  chef: "original chef character illustration",
  schoolyard: "original schoolyard scene illustration",
  mecha: "original mecha illustration",
  seal: "circular stamp seal",
  woodgrain: "carved wood-grain pattern",
  cassette: "retro cassette",
  sunburst: "retro sunburst",
  wordmark: "abstract emblem of interlocking geometric shapes",
  script: "flowing abstract ribbon swirl",
  outlined: "two horizontal abstract bars crossed by a diagonal stroke",
  slogan: "three stacked abstract bars of decreasing width",
  neon: "neon-tube outline sign",
};

/* Prints that are normally text — ask for an abstract mark instead so the
   model does not invent garbled or misspelled lettering. */
const TEXT_ART = new Set(["wordmark", "script", "outlined", "slogan"]);

/* ------------------------------------------------------------- shot recipes */

const APPAREL = /T-Shirts|Hoodies|Jerseys|Trousers|Aprons|Uniforms/;

const CUPBOARD = /Cups, Plates/;
const HEADWEAR = /Caps & Headwear/;
const BAGS = /Bags & Carry/;
const FOOT = /Footwear/;
const WINDOW = /Window & Wall/;

function placementPhrase(place, category) {
  const p = place.toLowerCase();
  if (p === "allover")
    return "the print covers the whole body as a dense all-over pattern that wraps the garment";
  if (p === "sleeve") return "the print sits on the short sleeve, running with the sleeve edge";
  if (p === "back") return "the print is large and centred on the back panel";
  if (p === "chest") return "the print sits at the centre chest";
  if (p === "pocket") return "the print is small and sits on the chest pocket";
  if (p === "wrap") return "the print wraps around the body of the item";
  if (p === "front") return "the print is centred on the front";
  return "the print sits on the left chest, about 9 cm wide";
}

const FLAT_TEXTILE = /towel|napkin|placemat|blanket|cushion|poncho|raincoat/i;
const SLEEVELESS = /tank|vest|sleeveless|singlet/i;

/* Name-specific construction details, so a tie-dye tee is not drawn as a plain
   tee and a polo gets its collar. */
const DETAILS = [
  [/zip[- ]?up|full-zip/i, "It has a full-length centre-front zipper with a metal pull and a hood with drawcords."],
  [/hoodie/i, "It has a hood with drawcords, a kangaroo pocket and ribbed cuffs and hem."],
  [/bomber|varsity|track ?jacket/i, "It has a front zip closure and ribbed collar, cuffs and hem."],
  [/embroider/i, "The mark is embroidered rather than screen-printed."],
  [/reflective/i, "The mark is reflective silver tape."],
  [/tie-dye/i, "The fabric has a soft tie-dye wash with irregular tonal swirls."],
  [/acid-wash/i, "The fabric has a faded acid-wash finish with subtle tonal variation."],
  [/ringer/i, "It has contrasting ribbed neckband and sleeve cuffs in a second colour."],
  [/chest-pocket/i, "It has a single chest pocket."],
  [/polo/i, "It has a ribbed collar and a short button placket."],
  [/dri-fit|performance/i, "It is a smooth technical knit with a fine performance texture."],
  [/organic/i, "It is soft organic-cotton jersey with a slightly slubby texture."],
  [/cropped/i, "The hem is cropped short."],
  [/raw-hem/i, "The hem is raw and simply overlocked, with a slightly frayed cut edge."],
  [/oversized|boxy/i, "The cut is oversized and boxy with dropped shoulders."],
];

function detailPhrase(name) {
  return DETAILS.filter(([re]) => re.test(name))
    .slice(0, 2)
    .map(([, s]) => ` ${s}`)
    .join("");
}
const UMBRELLA = /umbrella|parasol/i;
const MUGLIKE = /mug|cup|pitcher|jug/i;

function setup(row) {
  const { category, name, place } = row;
  if (UMBRELLA.test(name))
    return {
      staging: "shown fully open with the canopy facing the camera at a three-quarter angle, centred, single item only",
      surface: "seamless light warm-grey studio sweep with a soft natural shadow under the canopy",
    };
  if (FLAT_TEXTILE.test(name))
    return {
      staging: "laid out flat and neatly smoothed on the studio surface, photographed from directly above (top-down), perfectly straight and centred, the printed face up, edges square to the frame, natural soft wrinkles in the fabric",
      surface: "seamless light warm-grey studio sweep, evenly lit with soft directional shading and no visible seams",
    };
  if (APPAREL.test(category))
    return {
      staging: `laid out flat and neatly smoothed on the studio surface, photographed from directly above (top-down), perfectly straight and centred, ${place.toLowerCase() === "back" ? "the back of the garment facing up" : "the front of the garment facing up"}, ${/apron/i.test(name) ? "the neck loop at the top and the waist ties laid out to the sides" : SLEEVELESS.test(name) ? "the armholes neatly shaped, no sleeves" : "sleeves placed out to the sides"}, natural soft wrinkles and ribbed hems`,
      surface: "seamless light warm-grey studio sweep, evenly lit with soft directional shading and no visible seams",
    };
  if (HEADWEAR.test(category))
    return {
      staging: "on an invisible stand at a three-quarter angle showing the front panel and the brim, completely upright, centred",
      surface: "seamless light warm-grey studio sweep with a soft natural shadow under the item",
    };
  if (BAGS.test(category))
    return {
      staging: "freestanding, lightly filled so it holds its shape, three-quarter front view, centred",
      surface: "seamless light warm-grey studio sweep with a soft contact shadow",
    };
  if (FOOT.test(category))
    return {
      staging: "a single item shown at a three-quarter angle on the floor plane, centred, no feet or legs",
      surface: "seamless light warm-grey studio sweep with a soft shadow trailing to the right",
    };
  if (CUPBOARD.test(category))
    return {
      staging: MUGLIKE.test(name)
        ? "standing upright, three-quarter front view, centred, single item only, with exactly one handle"
        : "standing upright, three-quarter front view, centred, single item only",
      surface: "seamless light warm-grey studio sweep with a soft natural shadow",
    };
  if (WINDOW.test(category))
    return {
      staging:
        "shown as the finished printed piece mounted flat and square to the camera, centred, cropped just inside its edges",
      surface: "clean neutral studio wall behind, soft even lighting with a faint reflection",
    };
  return {
    staging: "laid out neatly at a slight angle, product fully in frame and centred",
    surface: "seamless light warm-grey studio sweep with soft directional shadow",
  };
}

function inkPhrase(row) {
  const { category, name } = row;
  if (/embroider/i.test(name))
    return "raised satin-stitch embroidery: the threads sit on top of the knit with a soft sheen and tiny stitch texture, neatly and evenly spaced. Not a patch and no drop shadow.";
  if (/reflective/i.test(name))
    return "retroreflective silver ink fused into the fabric: it has a faint metallic sheen, follows the knit texture, crisp edges. Not a sticker, no drop shadow.";
  if (UMBRELLA.test(name))
    return "a matte screen print on the canopy panels: it follows the tight fabric and the pucker along every seam, crisp edges, no drop shadow, not a sticker.";
  if (FLAT_TEXTILE.test(name))
    return "matte water-based screen ink printed INTO the woven textile: it follows the weave and the soft folds, slightly absorbs into the fibres, with the soft edge of a real screen print. Not a sticker, no drop shadow, not a floating layer.";
  if (APPAREL.test(category))
    return "matte water-based screen ink printed INTO the fabric: it bends with every fold and crease, follows the knit texture, slightly absorbs into the fibres, and shows tiny print-edge softness like a real screen print. It is not a sticker and has no drop shadow or floating layer.";
  if (CUPBOARD.test(category))
    return "a fired-on ceramic / metal print: it follows the curvature of the surface, sits under the glaze with a faint sheen, and slightly fades at the edges of the wrap like a real sublimation or pad print. Not a sticker, no drop shadow.";
  if (HEADWEAR.test(category))
    return "a flat screen print on the panel: it curves with the crown, follows the twill weave, matte ink with crisp edges. Not a sticker, no drop shadow.";
  if (BAGS.test(category))
    return "a matte screen print on the fabric: it follows the weave and the soft folds of the material, with the crisp edge of a real print. Not a sticker, no drop shadow.";
  if (WINDOW.test(category))
    return "printed vinyl applied to the surface: crisp edges, a very slight sheen, it sits flat on the material with realistic reflections. Not a floating graphic.";
  return "a clean matte print fused into the surface: crisp edges, following the object's texture and curvature, no drop shadow, not a sticker.";
}

const CAMERA =
  "Shot on an 85mm lens at f/8, soft large softbox from the upper left with a gentle rim light on the opposite edge, neutral white balance, true-to-life colour, sharp focus edge to edge, natural texture detail, high resolution, professional e-commerce catalogue photography";

export function buildPrompt(row) {
  const colors = COLORWAYS[(row.n - 1) % 45];
  const [bodyName, bodyHex, accentName, accentHex] = colors;
  const art = ART_PHRASE[row.art] ?? `${row.art} motif`;
  const print = TEXT_ART.has(row.art)
    ? `${art} in ${accentName} (${accentHex}) — abstract mark, no readable letters`
    : `${art} in ${accentName} (${accentHex})`;
  const { staging, surface } = setup(row);
  const article = /^[aeiou]/i.test(row.name) ? "an" : "a";

  const prompt = [
    `Professional studio product photograph of ${article} ${row.name.toLowerCase()} in ${bodyName} (${bodyHex}).${detailPhrase(row.name)}`,
    `The item is ${staging}, over a ${surface}.`,
    print === ""
      ? ""
      : `On it, ${placementPhrase(row.place, row.category)}: ${print}. The print is ${inkPhrase(row)}`,
    CAMERA + ".",
    "The graphic is cut out cleanly with no rectangular background block, no white border, no label, no patch and no sticker outline — only the motif itself is printed.",
    "One product only — no people, no hands, no props, no text, no lettering, no watermark, no extra logos, no collage, no border.",
  ]
    .filter(Boolean)
    .join(" ");

  return {
    n: row.n,
    slug: `${row.name
      .toLowerCase()
      .replace(/['’]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")}-${String(row.n).padStart(3, "0")}`,
    name: row.name,
    category: row.category,
    art,
    placement: row.place,
    colorway: `${bodyName} and ${accentName}`,
    palette: { body: bodyHex, ink: accentHex },
    prompt,
  };
}

const out = rows.map(buildPrompt);

if (process.argv.includes("--print")) {
  const n = Number(process.argv[process.argv.indexOf("--print") + 1]) || 3;
  for (const p of out.slice(0, n)) console.log(`\n[${p.n}] ${p.name} — ${p.slug}\n${p.prompt}`);
} else {
  const file = path.join(ROOT, "scripts/catalog/ai-prompts.json");
  fs.writeFileSync(file, JSON.stringify(out, null, 1));
  console.log(`✓ scripts/catalog/ai-prompts.json (${out.length} prompts)`);
}
