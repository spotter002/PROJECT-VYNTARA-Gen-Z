import { cache } from "react";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";
import { env } from "@/lib/env";

export type PublicSettings = {
  shopName: string;
  whatsappNumber: string;
  hours: string;
  freeDeliveryFrom: number;
  socials: Record<string, string>;
  deliveryFeeRules: Record<string, unknown>;
};

const loadSettings = unstable_cache(
  async (): Promise<PublicSettings | null> => {
    const settings = await prisma.siteSettings.findUnique({ where: { id: "main" } });
    if (!settings) return null;
    return {
      shopName: settings.shopName,
      whatsappNumber: settings.whatsappNumber,
      hours: settings.hours,
      freeDeliveryFrom: settings.freeDeliveryFrom,
      socials: (settings.socials as Record<string, string>) ?? {},
      deliveryFeeRules: (settings.deliveryFeeRules as Record<string, unknown>) ?? {},
    };
  },
  ["site-settings"],
  { revalidate: 300, tags: ["site-settings"] }
);

export const getSiteSettings = cache(async (): Promise<PublicSettings> => {
  const fallback: PublicSettings = {
    shopName: env.NEXT_PUBLIC_SHOP_NAME,
    whatsappNumber: env.NEXT_PUBLIC_WHATSAPP_NUMBER,
    hours: "Mon–Sat · 9am–7pm EAT",
    freeDeliveryFrom: env.FREE_DELIVERY_THRESHOLD,
    socials: {
      instagram: "https://instagram.com/vyntara",
      tiktok: "https://tiktok.com/@vyntara",
    },
    deliveryFeeRules: { base: env.DELIVERY_FEE },
  };

  try {
    const settings = await loadSettings();
    if (!settings) return fallback;
    return {
      ...settings,
      socials: { ...fallback.socials, ...settings.socials },
    };
  } catch {
    return fallback;
  }
});
