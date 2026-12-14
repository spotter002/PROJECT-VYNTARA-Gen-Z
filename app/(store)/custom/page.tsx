import type { Metadata } from "next";
import { QuoteWizard } from "@/components/custom/QuoteWizard";
import { Squiggle, StarDoodle } from "@/components/ui/Doodles";

export const metadata: Metadata = {
  title: "Custom orders",
  description:
    "Request a quote for bulk merch, jerseys, custom tees, painted sneakers, stickers and vinyl from Vyntara Nairobi.",
  alternates: { canonical: "/custom" },
};

export default async function CustomPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string; item?: string }>;
}) {
  const { service, item } = await searchParams;
  return (
    <div className="container-x pb-24 pt-6 sm:pt-10">
      <header className="relative mb-8 flex flex-col gap-3 sm:mb-12">
        <StarDoodle className="absolute right-2 top-0 h-8 w-8 text-hotpink" />
        <p className="label-mono text-lime">Custom order</p>
        <h1 className="display text-5xl sm:text-7xl">Drop your design.</h1>
        <div className="flex items-center gap-3 text-content-muted">
          <Squiggle className="h-5 w-20 text-violet" />
          <p className="text-sm">Five steps. One loud result.</p>
        </div>
      </header>

      <QuoteWizard
        initialService={service}
        initialItem={item}
      />
    </div>
  );
}
