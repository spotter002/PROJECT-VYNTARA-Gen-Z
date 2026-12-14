import type { Metadata } from "next";
import { prisma, safeQuery } from "@/lib/db";
import { WorkSamples } from "@/components/home/WorkSamples";
import { CtaSection } from "@/components/home/CtaSection";
import { getSiteSettings } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Jerseys, campaign merch, custom tees, painted sneakers and vinyl by Vyntara Nairobi.",
  alternates: { canonical: "/work" },
};

export const revalidate = 300;

export default async function WorkPage() {
  const [items, settings] = await Promise.all([
    safeQuery(
      () =>
        prisma.portfolioItem.findMany({
          where: { isPublished: true },
          orderBy: { order: "asc" },
        }),
      []
    ),
    getSiteSettings(),
  ]);

  return (
    <div className="pb-10">
      <div className="container-x pt-8">
        <p className="label-mono text-violet">Portfolio</p>
        <h1 className="display mt-2 text-5xl sm:text-7xl">Receipts.</h1>
        <p className="mt-3 max-w-md text-sm text-content-muted">
          Real jobs, real clients. Filter by what you need made.
        </p>
      </div>

      <WorkSamples
        items={items.map((item) => ({
          id: item.id,
          title: item.title,
          image: item.image,
          category: item.category,
          description: item.description,
        }))}
      />
      <CtaSection whatsappNumber={settings.whatsappNumber} />
    </div>
  );
}
