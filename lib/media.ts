/**
 * All storefront imagery is generated in-house and served from /public.
 * Files are 900×1125 WebP (product), 1200×800 (site) or 240×240 (avatar).
 */
export const HERO_IMAGES = {
  hoodie: "/images/products/custom-hoodie-1.webp",
  jersey: "/images/products/single-custom-jersey-1.webp",
  sneakers: "/images/work/sneakers-1.webp",
  mug: "/images/products/printed-mug-1.webp",
  animeTee: "/images/products/anime-inspired-graphic-tee-1.webp",
};

export const PRESS_IMAGES = {
  tshirt: "/images/products/basic-printed-tee-1.webp",
  hoodie: "/images/products/custom-hoodie-1.webp",
  cap: "/images/products/branded-cap-1.webp",
  mug: "/images/products/printed-mug-1.webp",
  plate: "/images/products/ceramic-plate-1.webp",
  phone: "/images/products/custom-phone-case-1.webp",
  mousepad: "/images/products/xl-mousepad-1.webp",
  tote: "/images/products/canvas-tote-1.webp",
};

export const PROCESS_IMAGES = {
  heatPress: "/images/site/studio.webp",
  plotter: "/images/site/vinyl.webp",
  weeding: "/images/site/vinyl.webp",
  studio: "/images/site/workspace.webp",
  pressing: "/images/site/after.webp",
};

export const BEFORE_IMAGE = "/images/site/before.webp";
export const AFTER_IMAGE = "/images/site/after.webp";

export const ABOUT_IMAGES = {
  team: "/images/site/workspace.webp",
  studio: "/images/site/studio.webp",
  detail: "/images/site/sneakers.webp",
};

type Sample = {
  title: string;
  image: string;
  category: string;
  description: string;
};

export const PORTFOLIO_SAMPLES: Sample[] = [
  {
    title: "Nairobi United Away Kit",
    image: "/images/products/single-custom-jersey-1.webp",
    category: "Jerseys",
    description: "22-piece squad kit with names, numbers and sponsor lockup.",
  },
  {
    title: "Eastlands FC Home Set",
    image: "/images/products/jersey-set-11-pcs-1.webp",
    category: "Jerseys",
    description: "Full team jerseys with sublimated crests.",
  },
  {
    title: "Matchday Numbering",
    image: "/images/products/htv-name-set-1.webp",
    category: "Jerseys",
    description: "Vinyl name and number sets pressed for a five-a-side league.",
  },
  {
    title: "School Sports Kit",
    image: "/images/products/school-sports-kit-1.webp",
    category: "Jerseys",
    description: "Inter-house kits for a Nairobi secondary school.",
  },
  {
    title: "Campaign Tee — Kesi",
    image: "/images/products/campaign-tee-bulk-1.webp",
    category: "Tees",
    description: "120 promotional tees for a youth campaign launch.",
  },
  {
    title: "Anime-Inspired Drop",
    image: "/images/products/anime-inspired-graphic-tee-1.webp",
    category: "Tees",
    description: "Original artwork, not licensed characters.",
  },
  {
    title: "Heavyweight Blank",
    image: "/images/products/heavyweight-boxy-tee-1.webp",
    category: "Tees",
    description: "240gsm cotton tee with a single-colour chest print.",
  },
  {
    title: "Streetwear Capsule",
    image: "/images/products/basic-printed-tee-1.webp",
    category: "Tees",
    description: "12-piece capsule for a local streetwear label.",
  },
  {
    title: "Studio Hoodie",
    image: "/images/products/custom-hoodie-1.webp",
    category: "Hoodies",
    description: "Embroidered-look vinyl chest logo.",
  },
  {
    title: "Oversized Drop Hoodie",
    image: "/images/products/oversized-hoodie-1.webp",
    category: "Hoodies",
    description: "Back print with sleeve hits.",
  },
  {
    title: "Team Hoodie",
    image: "/images/products/team-hoodie-1.webp",
    category: "Hoodies",
    description: "Bulk order for a rugby club.",
  },
  {
    title: "Zip-Up Merch",
    image: "/images/products/streetwear-zip-hoodie-1.webp",
    category: "Hoodies",
    description: "Merch drop with tonal print.",
  },
  {
    title: "Snapback Series",
    image: "/images/products/custom-snapback-1.webp",
    category: "Caps",
    description: "Six-panel caps with rubberised patch.",
  },
  {
    title: "Curved Brim Logo",
    image: "/images/products/branded-cap-1.webp",
    category: "Caps",
    description: "Caps for a corporate activation.",
  },
  {
    title: "Dad Cap Pack",
    image: "/images/products/custom-bucket-hat-1.webp",
    category: "Caps",
    description: "Tonal embroidery-style vinyl.",
  },
  {
    title: "Branded Mug Set",
    image: "/images/products/printed-mug-1.webp",
    category: "Mugs",
    description: "48 mugs with a full-wrap logo.",
  },
  {
    title: "Colour-Change Mug",
    image: "/images/products/magic-colour-change-mug-1.webp",
    category: "Mugs",
    description: "Heat-reveal mugs for a giveaway.",
  },
  {
    title: "Ceramic Plate Commissions",
    image: "/images/products/ceramic-plate-1.webp",
    category: "Mugs",
    description: "Sublimated dessert plates for a hotel.",
  },
  {
    title: "Hand-Painted Sneakers",
    image: "/images/work/sneakers-1.webp",
    category: "Sneakers",
    description: "Hand-painted colourway with sealed finish.",
  },
  {
    title: "Vinyl-Cut Custom AF1",
    image: "/images/work/sneakers-2.webp",
    category: "Sneakers",
    description: "Layered vinyl panels and heel lettering.",
  },
  {
    title: "Wedding Sneakers",
    image: "/images/work/sneakers-3.webp",
    category: "Sneakers",
    description: "Pair customised for a groom's party.",
  },
  {
    title: "Sticker Sheet Pack",
    image: "/images/products/sticker-pack-1.webp",
    category: "Vinyl",
    description: "Die-cut sticker sheets for a brand kit.",
  },
  {
    title: "Salon Wall Graphics",
    image: "/images/products/wall-decal-1.webp",
    category: "Vinyl",
    description: "Removable wall vinyl for a Nairobi salon.",
  },
  {
    title: "Car Decal Kit",
    image: "/images/products/car-decal-1.webp",
    category: "Vinyl",
    description: "Cut vinyl for a matatu crew.",
  },
];

export const TESTIMONIAL_SEED = [
  {
    name: "Amina O.",
    image: "/images/avatars/amina.webp",
    text: "Our team kits landed in four days and the numbering is crisp. The group chat went mad.",
    rating: 5,
  },
  {
    name: "Brian K.",
    image: "/images/avatars/brian.webp",
    text: "Sent a rough sketch on WhatsApp, got a mockup same day. Hoodie quality is heavy in the best way.",
    rating: 5,
  },
  {
    name: "Wanjiru M.",
    image: "/images/avatars/wanjiru.webp",
    text: "The painted sneakers are insane. Everyone asks where I got them.",
    rating: 5,
  },
  {
    name: "Otieno D.",
    image: "/images/avatars/otieno.webp",
    text: "We ordered 60 campaign tees. Clean prints, fair price, no drama.",
    rating: 4,
  },
  {
    name: "Leila A.",
    image: "/images/avatars/leila.webp",
    text: "Mugs and sticker packs for our launch. Packaging looked premium.",
    rating: 5,
  },
  {
    name: "Njeri W.",
    image: "/images/avatars/njeri.webp",
    text: "The vinyl wall decal transformed our salon. Installation guide was easy.",
    rating: 5,
  },
];
