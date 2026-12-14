import { PRESS_IMAGES } from "@/lib/media";

export const NAV_LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/custom", label: "Custom" },
  { href: "/work", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/account", label: "Account" },
];

export const PRESS_SURFACES = [
  { name: "Tees", slug: "t-shirts", image: PRESS_IMAGES.tshirt, note: "Cotton + blends" },
  { name: "Hoodies", slug: "hoodies", image: PRESS_IMAGES.hoodie, note: "Heavyweight" },
  { name: "Caps", slug: "caps", image: PRESS_IMAGES.cap, note: "Front + side" },
  { name: "Mugs", slug: "mugs", image: PRESS_IMAGES.mug, note: "Full wrap" },
  { name: "Plates", slug: "mugs", image: PRESS_IMAGES.plate, note: "Ceramic" },
  { name: "Phone cases", slug: "phone-cases", image: PRESS_IMAGES.phone, note: "Most models" },
  { name: "Mousepads", slug: "phone-cases", image: PRESS_IMAGES.mousepad, note: "Desk size" },
  { name: "Totes", slug: "bags", image: PRESS_IMAGES.tote, note: "Canvas" },
];

export const SERVICES = [
  { id: "Merch", title: "Campaign merch", line: "Bulk tees, caps, mugs.", emoji: "🔥" },
  { id: "Jersey", title: "Jersey printing", line: "Names, numbers, sponsors.", emoji: "⚽" },
  { id: "Custom Tee", title: "Custom tees", line: "Anime, streetwear, you.", emoji: "✨" },
  { id: "Custom Shoes", title: "Custom shoes", line: "Hand-painted sneakers.", emoji: "👟" },
  { id: "Stickers/Vinyl", title: "Stickers & vinyl", line: "Labels, decals, packaging.", emoji: "🖤" },
  { id: "Other", title: "Something else", line: "Tell us the idea.", emoji: "✦" },
] as const;

export const HOW_IT_WORKS = [
  { title: "Send idea", line: "Drop a ref or a rough sketch.", icon: "send" },
  { title: "Approve mockup", line: "We mock it, you sign off.", icon: "check" },
  { title: "We press", line: "Heat, vinyl, hands on.", icon: "flame" },
  { title: "Pick up / delivery", line: "Nairobi same-week.", icon: "truck" },
];

export const STATS = [
  { value: 500, suffix: "+", label: "Jerseys" },
  { value: 1200, suffix: "+", label: "Mugs" },
  { value: 50, suffix: "+", label: "Brands" },
  { value: 6, suffix: " yrs", label: "Pressing" },
];

export const SIZES = ["XS", "S", "M", "L", "XL", "2XL", "3XL"];

export const COLORS = [
  { name: "Black", hex: "#111111" },
  { name: "Paper", hex: "#F5F3EE" },
  { name: "Lime", hex: "#C6FF3D" },
  { name: "Pink", hex: "#FF3D9A" },
  { name: "Violet", hex: "#7B5CFF" },
  { name: "Navy", hex: "#1B2A4A" },
];

export const MARQUEE_ITEMS = [
  "T-SHIRTS",
  "HOODIES",
  "JERSEYS",
  "MUGS",
  "CAPS",
  "SNEAKERS",
  "STICKERS",
];

export const PORTFOLIO_CATEGORIES = [
  "All",
  "Jerseys",
  "Tees",
  "Hoodies",
  "Caps",
  "Mugs",
  "Sneakers",
  "Vinyl",
];
