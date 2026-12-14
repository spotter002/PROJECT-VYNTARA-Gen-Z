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

export { hexToRgb, clamp, shade, luminance, mix, rng, esc, vectorText, motif };
