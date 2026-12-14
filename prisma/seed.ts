/**
 * Vyntara seed. Idempotent: clears shop data, then recreates it.
 * Run: npm run db:seed
 *
 * Every image is an in-house generated WebP under /public/images, named after
 * the product it shows, so catalog data and imagery always agree.
 */
import "dotenv/config";
import { PrismaClient, Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { PORTFOLIO_SAMPLES, TESTIMONIAL_SEED } from "../lib/media";
import CATALOG from "./catalog-300.json";

const prisma = new PrismaClient();

const CATEGORIES = [
  { name: "T-Shirts", slug: "t-shirts", order: 1, image: "/images/products/basic-printed-tee-1.webp" },
  { name: "Hoodies", slug: "hoodies", order: 2, image: "/images/products/custom-hoodie-1.webp" },
  { name: "Jerseys", slug: "jerseys", order: 3, image: "/images/products/single-custom-jersey-1.webp" },
  { name: "Mugs & Plates", slug: "mugs", order: 4, image: "/images/products/printed-mug-1.webp" },
  { name: "Caps & Hats", slug: "caps", order: 5, image: "/images/products/branded-cap-1.webp" },
  { name: "Phone & Desk", slug: "phone-cases", order: 6, image: "/images/products/custom-phone-case-1.webp" },
  { name: "Totes & Bags", slug: "bags", order: 7, image: "/images/products/canvas-tote-1.webp" },
  { name: "Stickers & Vinyl", slug: "vinyl", order: 8, image: "/images/products/sticker-pack-1.webp" },
  { name: "T-Shirts & Polos", slug: "t-shirts-polos", order: 9, image: "/images/products/catalog/classic-crew-neck-tee-001.webp" },
  { name: "Hoodies, Sweats & Jackets", slug: "hoodies-jackets", order: 10, image: "/images/products/catalog/pullover-hoodie-029.webp" },
  { name: "Jerseys & Sports Kits", slug: "jerseys-kits", order: 11, image: "/images/products/catalog/football-club-home-jersey-051.webp" },
  { name: "Trousers & Bottoms", slug: "trousers-bottoms", order: 12, image: "/images/products/catalog/fleece-joggers-081.webp" },
  { name: "Aprons", slug: "aprons", order: 13, image: "/images/products/catalog/bbq-grill-apron-101.webp" },
  { name: "Uniforms & Work Outfits", slug: "uniforms-workwear", order: 14, image: "/images/products/catalog/chef-coat-113.webp" },
  { name: "Caps & Headwear", slug: "caps-headwear", order: 15, image: "/images/products/catalog/fitted-baseball-cap-153.webp" },
  { name: "Bags & Carry", slug: "bags-carry", order: 16, image: "/images/products/catalog/cotton-canvas-tote-177.webp" },
  { name: "Footwear & Accessories", slug: "footwear-accessories", order: 17, image: "/images/products/catalog/custom-sneakers-191.webp" },
  { name: "Window & Wall Advertising", slug: "window-wall", order: 18, image: "/images/products/catalog/storefront-window-logo-decal-201.webp" },
  { name: "Cups, Plates & Umbrellas", slug: "drinkware-dining", order: 19, image: "/images/products/catalog/classic-ceramic-mug-221.webp" },
  { name: "Gifting", slug: "gifting", order: 20, image: "/images/products/catalog/corporate-gift-hamper-box-291.webp" },
];

const sizes = (labels = ["S", "M", "L", "XL"]) =>
  labels.map((size) => ({ size, stock: 12, color: null as string | null }));

type ProductSeed = {
  name: string;
  slug: string;
  description: string;
  basePrice: number;
  compareAtPrice?: number;
  category: string;
  isCustomizable?: boolean;
  isFeatured?: boolean;
  stockStatus?: "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK" | "MADE_TO_ORDER";
  image?: string;
  variants: { size?: string | null; color?: string | null; stock: number; price?: number }[];
};

const PRODUCTS: ProductSeed[] = [
  {
    name: "Basic Printed Tee",
    slug: "basic-printed-tee",
    description:
      "A 180gsm combed cotton tee with a single-colour heat-press print. Soft, breathable and built for everyday wear. Pick a size and we press it after you order.",
    basePrice: 1200,
    compareAtPrice: 1500,
    category: "t-shirts",
    isCustomizable: true,
    isFeatured: true,
    variants: sizes(),
  },
  {
    name: "Anime-Inspired Graphic Tee",
    slug: "anime-inspired-graphic-tee",
    description:
      "Original anime-inspired artwork printed edge to edge on heavyweight cotton. Designed in-house — never licensed characters. Drop your own reference if you want a custom panel.",
    basePrice: 1800,
    category: "t-shirts",
    isCustomizable: true,
    isFeatured: true,
    variants: sizes(),
  },
  {
    name: "Campaign Tee (Bulk)",
    slug: "campaign-tee-bulk",
    description:
      "Built for campaigns, launches and activations. Priced per piece, with one or two spot colours included. Minimum 20 pieces for bulk pricing.",
    basePrice: 950,
    category: "t-shirts",
    isCustomizable: true,
    variants: sizes(["S", "M", "L", "XL", "2XL"]),
  },
  {
    name: "Heavyweight Boxy Tee",
    slug: "heavyweight-boxy-tee",
    description:
      "A 240gsm boxy-fit tee that holds its shape. Puff print or flat vinyl on the chest and back. The one you reach for on repeat.",
    basePrice: 2200,
    compareAtPrice: 2600,
    category: "t-shirts",
    isCustomizable: true,
    variants: sizes(),
  },
  {
    name: "Custom Hoodie",
    slug: "custom-hoodie",
    description:
      "A 320gsm brushed-fleece hoodie with your design pressed or layered in HTV. Kangaroo pocket, double-lined hood, ribbed cuffs. Made to order in Nairobi.",
    basePrice: 2800,
    category: "hoodies",
    isCustomizable: true,
    isFeatured: true,
    variants: [
      { size: "S", color: "Black", stock: 8 },
      { size: "M", color: "Black", stock: 14 },
      { size: "L", color: "Black", stock: 10 },
      { size: "XL", color: "Black", stock: 5 },
    ],
  },
  {
    name: "Streetwear Zip Hoodie",
    slug: "streetwear-zip-hoodie",
    description:
      "Full-zip hoodie with a boxy cut and a matte vinyl back print. Layer it, crop it, whatever — the print stays put.",
    basePrice: 3400,
    category: "hoodies",
    isCustomizable: true,
    variants: sizes(["M", "L", "XL"]),
  },
  {
    name: "Oversized Hoodie",
    slug: "oversized-hoodie",
    description:
      "Dropped shoulders, extra length, zero compromise. A 400gsm fleece hoodie with a high-density chest hit and your name on the sleeve.",
    basePrice: 3200,
    category: "hoodies",
    isCustomizable: true,
    variants: sizes(["M", "L", "XL", "2XL"]),
  },
  {
    name: "Team Hoodie",
    slug: "team-hoodie",
    description:
      "Squad uniform, but comfortable. Embroidered-look crest, player initials and a number on the back. Bulk pricing from 10 pieces.",
    basePrice: 2600,
    category: "hoodies",
    isCustomizable: true,
    variants: sizes(),
  },
  {
    name: "Jersey Set (11 pcs)",
    slug: "jersey-set-11-pcs",
    description:
      "A full starting eleven: shirts, shorts and numbers, with team name and sponsor lockup. Sublimated panels, breathable mesh. Tell us the squad list at checkout.",
    basePrice: 22000,
    category: "jerseys",
    isCustomizable: true,
    isFeatured: true,
    variants: sizes(),
  },
  {
    name: "Single Custom Jersey",
    slug: "single-custom-jersey",
    description:
      "One shirt, fully customised: name, number, badges and sponsor. Great for a gift, a five-a-side team or a solo statement.",
    basePrice: 2500,
    category: "jerseys",
    isCustomizable: true,
    variants: sizes(),
  },
  {
    name: "School Sports Kit",
    slug: "school-sports-kit",
    description:
      "Inter-house kits built for term time. Colour-blocked with house names and numbers that survive the wash. Bulk lead time is 5–7 days.",
    basePrice: 1800,
    category: "jerseys",
    isCustomizable: true,
    variants: sizes(["S", "M", "L"]),
  },
  {
    name: "Corporate FC Kit",
    slug: "corporate-fc-kit",
    description:
      "The annual staff match, sorted. Clean polo-style kit with a chest logo and tonal sleeves. Order per player or as a set.",
    basePrice: 2100,
    category: "jerseys",
    isCustomizable: true,
    variants: sizes(["S", "M", "L", "XL"]),
  },
  {
    name: "Printed Mug",
    slug: "printed-mug",
    description:
      "A 330ml ceramic mug with a full-wrap print that survives the dishwasher. Add a name, a logo or a whole illustration.",
    basePrice: 650,
    category: "mugs",
    isCustomizable: true,
    isFeatured: true,
    variants: [
      { color: "White", stock: 40 },
      { color: "Black", stock: 18 },
    ],
  },
  {
    name: "Magic Colour-Change Mug",
    slug: "magic-colour-change-mug",
    description:
      "Black until hot water hits, then your design appears. A small piece of theatre for giveaways and gifts.",
    basePrice: 950,
    category: "mugs",
    isCustomizable: true,
    variants: [
      { color: "Black", stock: 22 },
      { color: "White", stock: 12 },
    ],
  },
  {
    name: "Ceramic Plate",
    slug: "ceramic-plate",
    description:
      "A 20cm ceramic plate pressed with a food-safe sublimation print. Popular for hotels, weddings and slightly chaotic gifts.",
    basePrice: 1100,
    category: "mugs",
    isCustomizable: true,
    variants: [
      { size: "20cm", stock: 16 },
      { size: "26cm", stock: 9, price: 1500 },
    ],
  },
  {
    name: "Coaster Set",
    slug: "coaster-set",
    description:
      "Four cork-backed ceramic coasters in a printed set. Branded sets make an easy corporate gift that actually gets used.",
    basePrice: 700,
    category: "mugs",
    isCustomizable: true,
    variants: [
      { size: "Set of 4", stock: 30 },
      { size: "Set of 8", stock: 14, price: 1200 },
    ],
  },
  {
    name: "Branded Cap",
    slug: "branded-cap",
    description:
      "A six-panel cotton cap with a curved brim and your logo on the front. Adjustable strap, one size fits most.",
    basePrice: 900,
    category: "caps",
    isCustomizable: true,
    isFeatured: true,
    variants: [
      { color: "Black", stock: 20 },
      { color: "Paper", stock: 15 },
      { color: "Lime", stock: 6 },
    ],
  },
  {
    name: "Custom Snapback",
    slug: "custom-snapback",
    description:
      "Flat-brim snapback with a rubberised front patch and optional side embroidery-style hit. One size, snap-adjustable.",
    basePrice: 1100,
    category: "caps",
    isCustomizable: true,
    variants: [
      { color: "Black", stock: 18 },
      { color: "Navy", stock: 10 },
    ],
  },
  {
    name: "Custom Bucket Hat",
    slug: "custom-bucket-hat",
    description:
      "Cotton twill bucket hat with a front print. Quietly the best merch item of the year.",
    basePrice: 1200,
    category: "caps",
    isCustomizable: true,
    variants: [
      { color: "Black", stock: 9 },
      { color: "Paper", stock: 7 },
    ],
  },
  {
    name: "Ribbed Beanie",
    slug: "ribbed-beanie",
    description:
      "A ribbed knit beanie with a woven-look front label. Cosy, compact and easy to ship in bulk.",
    basePrice: 800,
    category: "caps",
    isCustomizable: true,
    variants: [
      { color: "Black", stock: 25 },
      { color: "Violet", stock: 8 },
    ],
  },
  {
    name: "Custom Phone Case",
    slug: "custom-phone-case",
    description:
      "A slim hard-shell case printed with your artwork. We stock common iPhone, Samsung and Tecno models — ask if yours is missing.",
    basePrice: 1100,
    category: "phone-cases",
    isCustomizable: true,
    variants: [
      { size: "iPhone 15", stock: 10 },
      { size: "Samsung S24", stock: 8 },
      { size: "Tecno Camon 20", stock: 6 },
    ],
  },
  {
    name: "MagSafe Clear Case",
    slug: "magsafe-clear-case",
    description:
      "Crystal-clear MagSafe case with a printed insert that shows off your design. Yellowing-resistant coating.",
    basePrice: 1400,
    category: "phone-cases",
    isCustomizable: true,
    variants: [
      { size: "iPhone 14", stock: 7 },
      { size: "iPhone 15 Pro", stock: 9 },
    ],
  },
  {
    name: "XL Mousepad",
    slug: "xl-mousepad",
    description:
      "A stitched-edge mousepad with a full-bleed print. Smooth glide, rubber base, no fraying at the corners.",
    basePrice: 850,
    category: "phone-cases",
    isCustomizable: true,
    variants: [
      { size: "80 × 30cm", stock: 20 },
      { size: "90 × 40cm", stock: 12, price: 1100 },
    ],
  },
  {
    name: "Desk Mat",
    slug: "desk-mat",
    description:
      "A larger, softer desk mat for keyboards and mice. Water-resistant top, anti-slip base, edge-to-edge print.",
    basePrice: 1500,
    category: "phone-cases",
    isCustomizable: true,
    variants: [
      { size: "90 × 40cm", stock: 14 },
      { size: "120 × 60cm", stock: 6, price: 2200 },
    ],
  },
  {
    name: "Canvas Tote",
    slug: "canvas-tote",
    description:
      "A 12oz canvas tote with long handles and a screen-clean front print. The everyday carry for markets and books.",
    basePrice: 800,
    category: "bags",
    isCustomizable: true,
    isFeatured: true,
    variants: [
      { color: "Paper", stock: 30 },
      { color: "Black", stock: 22 },
    ],
  },
  {
    name: "Branded Tote",
    slug: "branded-tote",
    description:
      "A heavier tote built for retail and packaging: gusseted base, inner pocket and a two-colour print.",
    basePrice: 950,
    category: "bags",
    isCustomizable: true,
    variants: [
      { color: "Paper", stock: 18 },
      { color: "Black", stock: 16 },
    ],
  },
  {
    name: "Drawstring Bag",
    slug: "drawstring-bag",
    description:
      "A light drawstring gym bag with a full-front print. Ideal for schools, camps and event giveaways.",
    basePrice: 700,
    category: "bags",
    isCustomizable: true,
    variants: [
      { color: "Black", stock: 40 },
      { color: "Navy", stock: 24 },
    ],
  },
  {
    name: "Travel Pouch",
    slug: "travel-pouch",
    description:
      "A zip pouch for cables, cosmetics or chaos. Printed on both sides, with a water-resistant lining.",
    basePrice: 600,
    category: "bags",
    isCustomizable: true,
    variants: [
      { size: "Small", stock: 20 },
      { size: "Large", stock: 12, price: 850 },
    ],
  },
  {
    name: "Sticker Pack",
    slug: "sticker-pack",
    description:
      "A pack of ten die-cut vinyl stickers, waterproof and UV-resistant. Send us a logo sheet and we'll cut the set.",
    basePrice: 400,
    category: "vinyl",
    isCustomizable: true,
    variants: [
      { size: "10 pack", stock: 60 },
      { size: "25 pack", stock: 24, price: 850 },
    ],
  },
  {
    name: "Car Decal",
    slug: "car-decal",
    description:
      "Cut vinyl for car windows, bumpers and matatu crews. Seven-year outdoor vinyl, applied wet or dry.",
    basePrice: 1200,
    category: "vinyl",
    isCustomizable: true,
    variants: [
      { size: "Small", stock: 25 },
      { size: "Medium", stock: 15, price: 1800 },
      { size: "Large", stock: 8, price: 2600 },
    ],
  },
  {
    name: "Wall Decal",
    slug: "wall-decal",
    description:
      "Removable wall vinyl for studios, salons and bedrooms. We supply a squeegee and a fitting guide with every order.",
    basePrice: 1800,
    category: "vinyl",
    isCustomizable: true,
    variants: [
      { size: "60cm", stock: 12 },
      { size: "120cm", stock: 7, price: 2900 },
    ],
  },
  {
    name: "HTV Name Set",
    slug: "htv-name-set",
    description:
      "Iron-on name and number sets for jerseys and kits. Cut to your roster, ready to press at home.",
    basePrice: 500,
    category: "vinyl",
    isCustomizable: true,
    variants: [
      { color: "White", stock: 80 },
      { color: "Lime", stock: 45 },
    ],
  },
];

/** 300 catalog products, each with its own rendered photograph. */
const ALL_PRODUCTS: ProductSeed[] = [
  ...PRODUCTS,
  ...(CATALOG as {
    name: string;
    slug: string;
    description: string;
    basePrice: number;
    compareAtPrice: number;
    category: string;
    image: string;
    isCustomizable: boolean;
    isFeatured: boolean;
    variants: { size: string; stock: number }[];
  }[]).map((product) => ({
    name: product.name,
    slug: product.slug,
    description: product.description,
    basePrice: product.basePrice,
    compareAtPrice: product.compareAtPrice,
    category: product.category,
    image: product.image,
    isCustomizable: product.isCustomizable,
    isFeatured: product.isFeatured,
    variants: product.variants.map((variant) => ({ size: variant.size, stock: variant.stock })),
  })),
];

function sku(slug: string, index: number) {
  const tail = slug.toUpperCase().replace(/-/g, "").slice(-10);
  return `VYN-${tail}-${index + 1}`;
}

async function main() {
  console.log("→ seeding Vyntara");

  const adminEmail = (process.env.SEED_ADMIN_EMAIL || "admin@vyntara.co.ke").toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "ChangeMe!2026";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.payment.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.quoteRequest.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.portfolioItem.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.wishlist.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.analyticsEvent.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.loginAttempt.deleteMany();

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { passwordHash, role: "ADMIN", name: process.env.SEED_ADMIN_NAME || "Vyntara Admin" },
    create: {
      email: adminEmail,
      name: process.env.SEED_ADMIN_NAME || "Vyntara Admin",
      passwordHash,
      role: "ADMIN",
      phone: "254712345678",
    },
  });
  console.log(`  admin: ${admin.email} (${admin.role})`);

  const categories = new Map<string, string>();
  for (const category of CATEGORIES) {
    const created = await prisma.category.create({ data: category });
    categories.set(created.slug, created.id);
  }

  const productRecords: {
    id: string;
    name: string;
    basePrice: number;
    variants: { id: string; size: string | null; color: string | null; price: number | null; stock: number }[];
  }[] = [];

  for (const [index, product] of ALL_PRODUCTS.entries()) {
    const images = product.image
      ? [product.image]
      : [1, 2, 3].map((n) => `/images/products/${product.slug}-${n}.webp`);
    const created = await prisma.product.create({
      data: {
        name: product.name,
        slug: product.slug,
        description: product.description,
        basePrice: product.basePrice,
        compareAtPrice: product.compareAtPrice,
        categoryId: categories.get(product.category)!,
        images,
        altText: `${product.name} — custom printed by Vyntara`,
        isCustomizable: product.isCustomizable ?? false,
        isFeatured: product.isFeatured ?? false,
        stockStatus: product.stockStatus ?? "IN_STOCK",
        variants: {
          create: product.variants.map((variant, variantIndex) => ({
            size: variant.size ?? null,
            color: variant.color ?? null,
            price: variant.price ?? null,
            stock: variant.stock,
            sku: sku(product.slug, index * 10 + variantIndex),
          })),
        },
      },
      include: { variants: true },
    });
    productRecords.push({
      id: created.id,
      name: created.name,
      basePrice: created.basePrice,
      variants: created.variants.map((v) => ({
        id: v.id,
        size: v.size,
        color: v.color,
        price: v.price,
        stock: v.stock,
      })),
    });
  }
  console.log(`  ${productRecords.length} products with variants`);

  for (const [index, sample] of PORTFOLIO_SAMPLES.entries()) {
    await prisma.portfolioItem.create({
      data: {
        title: sample.title,
        image: sample.image,
        category: sample.category,
        description: sample.description,
        order: index,
        isPublished: true,
      },
    });
  }
  console.log(`  ${PORTFOLIO_SAMPLES.length} portfolio items`);

  for (const testimonial of TESTIMONIAL_SEED) {
    await prisma.testimonial.create({
      data: {
        name: testimonial.name,
        image: testimonial.image,
        text: testimonial.text,
        rating: testimonial.rating,
        isPublished: true,
      },
    });
  }
  console.log(`  ${TESTIMONIAL_SEED.length} testimonials`);

  const quoteSeeds = [
    { name: "Amina Otieno", email: "amina@example.com", phone: "0712345678", serviceType: "Jersey", itemType: "Football kit (home + away)", quantity: 22, status: "NEW", description: "Need 22 kits for a weekend league. Names and numbers on the back, one sponsor on the chest.", budgetRange: "40k–60k" },
    { name: "Brian Kimani", email: "brian@example.com", phone: "0723456789", serviceType: "Custom Tee", itemType: "Anime-inspired streetwear tee", quantity: 15, status: "CONTACTED", description: "Original character art, 15 tees for a small drop. Need mockups before we commit.", budgetRange: "20k–30k" },
    { name: "Wanjiru Maina", email: "wanjiru@example.com", phone: "0734567890", serviceType: "Custom Shoes", itemType: "Hand-painted sneakers", quantity: 1, status: "QUOTED", description: "Custom wedding sneakers, white base, floral details, date is the 20th.", budgetRange: "5k–10k" },
    { name: "Dennis Otieno", email: "dennis@example.com", phone: "0745678901", serviceType: "Merch", itemType: "Campaign tees + caps", quantity: 120, status: "ACCEPTED", description: "120 tees and 60 caps for a youth campaign launch. One colour print, delivery to Westlands.", budgetRange: "100k+" },
    { name: "Leila Ahmed", email: "leila@example.com", phone: "0756789012", serviceType: "Stickers/Vinyl", itemType: "Product labels + packaging stickers", quantity: 500, status: "DONE", description: "Die-cut labels on a roll for our candle jars, plus thank-you stickers.", budgetRange: "15k–25k" },
  ];

  for (const [index, quote] of quoteSeeds.entries()) {
    await prisma.quoteRequest.create({
      data: {
        ...quote,
        status: quote.status as Prisma.QuoteRequestCreateInput["status"],
        deadline: new Date(Date.now() + (index + 2) * 7 * 86400000),
        consent: true,
        attachments: [],
        adminNotes: quote.status === "NEW" ? null : "Followed up on WhatsApp.",
        createdAt: new Date(Date.now() - (quoteSeeds.length - index) * 86400000),
      },
    });
  }
  console.log(`  ${quoteSeeds.length} quote requests`);

  const statuses: { status: Prisma.OrderCreateInput["status"]; daysAgo: number; payment: "SUCCESS" | "PENDING" | "FAILED" }[] = [
    { status: "COMPLETED", daysAgo: 21, payment: "SUCCESS" },
    { status: "COMPLETED", daysAgo: 16, payment: "SUCCESS" },
    { status: "SHIPPED", daysAgo: 9, payment: "SUCCESS" },
    { status: "READY", daysAgo: 6, payment: "SUCCESS" },
    { status: "PROCESSING", daysAgo: 4, payment: "SUCCESS" },
    { status: "PAID", daysAgo: 2, payment: "SUCCESS" },
    { status: "PENDING", daysAgo: 1, payment: "PENDING" },
    { status: "CANCELLED", daysAgo: 30, payment: "FAILED" },
  ];

  for (const [index, seed] of statuses.entries()) {
    const picks = [
      productRecords[index % productRecords.length],
      productRecords[(index + 7) % productRecords.length],
    ];
    const lines = picks.map((product, lineIndex) => {
      const variant = product.variants[(index + lineIndex) % product.variants.length];
      return {
        product,
        variant,
        qty: lineIndex === 0 ? 1 + (index % 3) : 1,
        price: variant.price ?? product.basePrice,
      };
    });
    const subtotal = lines.reduce((sum, line) => sum + line.price * line.qty, 0);
    const deliveryMethod = index % 3 === 0 ? "PICKUP" : "DELIVERY";
    const deliveryFee = deliveryMethod === "PICKUP" || subtotal >= 5000 ? 0 : 300;
    const createdAt = new Date(Date.now() - seed.daysAgo * 86400000);

    await prisma.order.create({
      data: {
        orderNumber: `VYN-${String(1000 + index)}`,
        customerName: ["Amina Otieno", "Brian Kimani", "Wanjiru Maina", "Dennis Otieno", "Leila Ahmed", "Njeri Waweru", "Samuel Mwangi", "Grace Achieng"][index],
        guestEmail: `customer${index + 1}@example.com`,
        guestPhone: `2547${String(10000000 + index * 111111)}`,
        status: seed.status,
        subtotal,
        deliveryFee,
        total: subtotal + deliveryFee,
        deliveryMethod: deliveryMethod as "PICKUP" | "DELIVERY",
        address:
          deliveryMethod === "DELIVERY"
            ? { street: "Ngong Road", area: "Kilimani", city: "Nairobi", notes: "" }
            : undefined,
        notes: index === 4 ? "Call before delivery." : null,
        createdAt,
        updatedAt: createdAt,
        items: {
          create: lines.map((line) => ({
            productId: line.product.id,
            variantId: line.variant.id,
            name: `${line.product.name}${line.variant.size ? ` · ${line.variant.size}` : ""}${
              line.variant.color ? ` / ${line.variant.color}` : ""
            }`,
            price: line.price,
            qty: line.qty,
          })),
        },
        payments: {
          create: {
            provider: index % 2 === 0 ? "MPESA" : "CARD",
            status: seed.payment,
            amount: subtotal + deliveryFee,
            reference: `VYN-${String(1000 + index)}`,
            mpesaReceipt: seed.payment === "SUCCESS" && index % 2 === 0 ? `Q${String(90000 + index)}KEN` : null,
            createdAt,
          },
        },
      },
    });
  }
  console.log(`  ${statuses.length} sample orders`);

  await prisma.siteSettings.upsert({
    where: { id: "main" },
    update: {},
    create: {
      id: "main",
      shopName: "Vyntara",
      whatsappNumber: "254712345678",
      hours: "Mon–Sat · 9am–7pm EAT",
      freeDeliveryFrom: 5000,
      deliveryFeeRules: { base: 300, freeFrom: 5000 },
      socials: {
        instagram: "https://instagram.com/vyntara",
        tiktok: "https://tiktok.com/@vyntara",
        whatsapp: "https://wa.me/254712345678",
      },
    },
  });

  console.log(`\n✓ Seed complete`);
  console.log("  Images: local generated WebP files in public/images.");
  console.log(`  Admin login: ${adminEmail} / ${adminPassword}`);
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
