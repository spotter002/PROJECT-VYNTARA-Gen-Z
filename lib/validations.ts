import { z } from "zod";

export const phoneSchema = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s()-]/g, ""))
  .refine((v) => /^(?:\+?254|0)7\d{8}$/.test(v), {
    message: "Enter a valid Kenyan phone number (07XX XXX XXX)",
  });

export const cartLineSchema = z.object({
  productId: z.string().min(1).max(64),
  variantId: z.string().min(1).max(64).optional().nullable(),
  qty: z.number().int().min(1).max(100),
  customizationNote: z.string().trim().max(500).optional(),
});

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(2).max(100),
  phone: phoneSchema,
  email: z.string().trim().email().max(160),
  deliveryMethod: z.enum(["PICKUP", "DELIVERY"]),
  address: z
    .object({
      street: z.string().trim().max(160).optional(),
      area: z.string().trim().max(120).optional(),
      city: z.string().trim().max(120).optional(),
      notes: z.string().trim().max(300).optional(),
    })
    .optional(),
  notes: z.string().trim().max(500).optional(),
  paymentProvider: z.enum(["MPESA", "CARD"]),
  consent: z.literal(true),
  items: z.array(cartLineSchema).min(1).max(40),
  honeypot: z.string().max(0).optional(),
  captchaToken: z.string().max(4000).optional(),
});

export const quoteSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(160),
  phone: phoneSchema,
  serviceType: z.enum([
    "Merch",
    "Jersey",
    "Custom Tee",
    "Custom Shoes",
    "Stickers/Vinyl",
    "Other",
  ]),
  itemType: z.string().trim().min(2).max(120),
  quantity: z.coerce.number().int().min(1).max(100000),
  deadline: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? new Date(v) : undefined))
    .refine((v) => !v || (!Number.isNaN(v.getTime()) && v > new Date()), {
      message: "Deadline must be in the future",
    }),
  description: z.string().trim().min(10).max(3000),
  colors: z.string().trim().max(200).optional(),
  budgetRange: z.string().trim().max(80).optional(),
  attachments: z.array(z.string().url().max(600)).max(6).default([]),
  consent: z.literal(true),
  honeypot: z.string().max(0).optional(),
  captchaToken: z.string().max(4000).optional(),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(160),
  message: z.string().trim().min(5).max(2000),
  consent: z.literal(true),
  honeypot: z.string().max(0).optional(),
  captchaToken: z.string().max(4000).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(160),
  password: z.string().min(8).max(200),
  totp: z.string().trim().max(10).optional(),
});

export const variantSchema = z.object({
  id: z.string().max(64).optional(),
  size: z.string().trim().max(40).optional().nullable(),
  color: z.string().trim().max(40).optional().nullable(),
  sku: z.string().trim().min(1).max(80),
  price: z.coerce.number().int().min(1).max(10_000_000).optional().nullable(),
  stock: z.coerce.number().int().min(0).max(1_000_000),
});

export const productSchema = z.object({
  name: z.string().trim().min(2).max(140),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(90)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a URL-safe slug"),
  description: z.string().trim().min(10).max(6000),
  basePrice: z.coerce.number().int().min(1).max(10_000_000),
  compareAtPrice: z.coerce.number().int().min(1).max(10_000_000).optional().nullable(),
  categoryId: z.string().min(1).max(64),
  images: z.array(z.string().url().max(600)).min(1).max(8),
  altText: z.string().trim().max(240).optional(),
  isCustomizable: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
  stockStatus: z
    .enum(["IN_STOCK", "LOW_STOCK", "OUT_OF_STOCK", "MADE_TO_ORDER"])
    .default("IN_STOCK"),
  variants: z.array(variantSchema).max(40).default([]),
});

export const productUpdateSchema = productSchema.partial().extend({
  isArchived: z.boolean().optional(),
});

export const orderStatusSchema = z.object({
  status: z.enum([
    "PENDING",
    "PAID",
    "PROCESSING",
    "READY",
    "SHIPPED",
    "COMPLETED",
    "CANCELLED",
  ]),
  note: z.string().trim().max(400).optional(),
});

export const quoteUpdateSchema = z.object({
  status: z
    .enum(["NEW", "CONTACTED", "QUOTED", "ACCEPTED", "DECLINED", "DONE"])
    .optional(),
  adminNotes: z.string().trim().max(2000).optional(),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  image: z.string().url().max(600).optional().nullable(),
  order: z.coerce.number().int().min(0).max(999).default(0),
});

export const testimonialSchema = z.object({
  name: z.string().trim().min(2).max(80),
  image: z.string().url().max(600),
  text: z.string().trim().min(5).max(600),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  isPublished: z.boolean().default(true),
});

export const portfolioSchema = z.object({
  title: z.string().trim().min(2).max(120),
  image: z.string().url().max(600),
  category: z.string().trim().min(2).max(60),
  description: z.string().trim().max(600).optional(),
  order: z.coerce.number().int().min(0).max(999).default(0),
  isPublished: z.boolean().default(true),
});

export const settingsSchema = z.object({
  shopName: z.string().trim().min(2).max(80),
  whatsappNumber: z.string().trim().regex(/^\d{9,15}$/),
  hours: z.string().trim().max(160),
  freeDeliveryFrom: z.coerce.number().int().min(0).max(1_000_000),
  deliveryFeeRules: z.record(z.string(), z.unknown()).optional(),
  socials: z.record(z.string(), z.string().max(300)).optional(),
});

export const analyticsSchema = z.object({
  name: z.string().trim().min(1).max(60),
  path: z.string().trim().max(300).optional(),
  properties: z.record(z.string(), z.unknown()).optional(),
  sessionId: z.string().trim().max(80).optional(),
});

export const mpesaStkSchema = z.object({
  orderNumber: z.string().trim().min(3).max(40),
  phone: phoneSchema,
});

export const mpesaCallbackSchema = z.object({
  Body: z.object({
    stkCallback: z.object({
      MerchantRequestID: z.string(),
      CheckoutRequestID: z.string(),
      ResultCode: z.number(),
      ResultDesc: z.string(),
      CallbackMetadata: z
        .object({
          Item: z.array(
            z.object({
              Name: z.string(),
              Value: z.union([z.string(), z.number()]).optional(),
            })
          ),
        })
        .optional(),
    }),
  }),
});
