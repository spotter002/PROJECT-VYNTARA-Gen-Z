import dynamic from "next/dynamic";
import { Hero } from "@/components/home/Hero";

const Marquee = dynamic(() => import("@/components/home/Marquee").then((m) => m.Marquee), { loading: () => null });
const PressGrid = dynamic(() => import("@/components/home/PressGrid").then((m) => m.PressGrid), { loading: () => null });
const FeaturedDrops = dynamic(() => import("@/components/home/FeaturedDrops").then((m) => m.FeaturedDrops), { loading: () => null });
const WorkSamples = dynamic(() => import("@/components/home/WorkSamples").then((m) => m.WorkSamples), { loading: () => null });
const HowItWorks = dynamic(() => import("@/components/home/HowItWorks").then((m) => m.HowItWorks), { loading: () => null });
const BeforeAfter = dynamic(() => import("@/components/home/BeforeAfter").then((m) => m.BeforeAfter), { loading: () => null });
const Stats = dynamic(() => import("@/components/home/Stats").then((m) => m.Stats), { loading: () => null });
const Testimonials = dynamic(() => import("@/components/home/Testimonials").then((m) => m.Testimonials), { loading: () => null });
const CtaSection = dynamic(() => import("@/components/home/CtaSection").then((m) => m.CtaSection), { loading: () => null });
import { prisma } from "@/lib/db";
import { safeQuery } from "@/lib/db";
import { getSiteSettings } from "@/lib/settings";
import { staticFeaturedProducts } from "@/lib/static-catalog";

export const revalidate = 60;

export default async function HomePage() {
  const [featured, portfolio, testimonials, settings] = await Promise.all([
    safeQuery(
      () =>
        prisma.product.findMany({
          where: { isActive: true, isArchived: false, isFeatured: true },
          take: 6,
          include: { category: true, variants: true },
          orderBy: { createdAt: "desc" },
        }),
      staticFeaturedProducts(6) as never
    ),
    safeQuery(
      () =>
        prisma.portfolioItem.findMany({
          where: { isPublished: true },
          orderBy: { order: "asc" },
          take: 9,
        }),
      []
    ),
    safeQuery(
      () =>
        prisma.testimonial.findMany({
          where: { isPublished: true },
          orderBy: { createdAt: "asc" },
          take: 6,
        }),
      []
    ),
    getSiteSettings(),
  ]);

  return (
    <>
      <Hero />
      <Marquee />
      <PressGrid />
      <FeaturedDrops products={featured} />
      <WorkSamples
        items={portfolio.map((item) => ({
          id: item.id,
          title: item.title,
          image: item.image,
          category: item.category,
          description: item.description,
        }))}
      />
      <HowItWorks />
      <BeforeAfter />
      <Stats />
      <Testimonials
        items={testimonials.map((item) => ({
          id: item.id,
          name: item.name,
          image: item.image,
          text: item.text,
          rating: item.rating,
        }))}
      />
      <CtaSection whatsappNumber={settings.whatsappNumber} />
    </>
  );
}
