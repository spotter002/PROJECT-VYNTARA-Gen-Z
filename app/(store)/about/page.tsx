import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ABOUT_IMAGES, PROCESS_IMAGES } from "@/lib/media";
import { BLUR_DATA_URL } from "@/lib/utils";
import { StarDoodle } from "@/components/ui/Doodles";

export const metadata: Metadata = {
  title: "About",
  description:
    "Vyntara is a Nairobi print studio with an 8-in-1 heat press and a vinyl plotter. Made loud, made local.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="container-x pb-24 pt-8">
      <header className="mb-10 max-w-3xl">
        <p className="label-mono text-lime">About</p>
        <h1 className="display mt-2 text-5xl sm:text-7xl">Made in Nairobi.</h1>
        <p className="mt-4 max-w-xl text-content-muted">
          One heat press. One plotter. A studio that treats your idea like a headline.
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div className="relative col-span-2 aspect-[16/10] overflow-hidden rounded-chunk border border-content/15">
          <Image
            src={PROCESS_IMAGES.heatPress}
            alt="Heat press machine in the Vyntara studio"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 66vw"
            placeholder="blur"
            blurDataURL={BLUR_DATA_URL}
            className="object-cover"
          />
        </div>
        <div className="relative aspect-[4/5] overflow-hidden rounded-chunk border border-content/15 sm:aspect-auto">
          <Image
            src={ABOUT_IMAGES.team}
            alt="Vyntara team at a football kit fitting"
            fill
            sizes="(max-width: 1024px) 50vw, 33vw"
            placeholder="blur"
            blurDataURL={BLUR_DATA_URL}
            className="object-cover"
          />
        </div>
        <div className="relative aspect-square overflow-hidden rounded-chunk border border-content/15">
          <Image
            src={PROCESS_IMAGES.plotter}
            alt="Vinyl plotter cutting a design"
            fill
            sizes="(max-width: 1024px) 50vw, 33vw"
            placeholder="blur"
            blurDataURL={BLUR_DATA_URL}
            className="object-cover"
          />
        </div>
        <div className="relative col-span-2 aspect-[16/10] overflow-hidden rounded-chunk border border-content/15">
          <Image
            src={PROCESS_IMAGES.pressing}
            alt="Printed apparel ready for collection"
            fill
            sizes="(max-width: 1024px) 100vw, 66vw"
            placeholder="blur"
            blurDataURL={BLUR_DATA_URL}
            className="object-cover"
          />
        </div>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-2">
        <div>
          <h2 className="display text-3xl sm:text-4xl">Print. Press. Repeat.</h2>
          <p className="mt-3 max-w-prose text-sm leading-relaxed text-content-muted">
            Vyntara started with team jerseys for a Sunday league and grew into a full
            branding shop: campaign merch, school kits, custom streetwear and vinyl for
            shopfronts. We keep runs small, mockups honest and deadlines real.
          </p>
          <p className="mt-3 max-w-prose text-sm leading-relaxed text-content-muted">
            Everything is pressed in-house on an 8-in-1 heat press or cut on our plotter.
            No middlemen, no mystery factories. If something isn't right, you talk to the
            person who made it.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {[
            { value: "500+", label: "Jerseys" },
            { value: "1,200+", label: "Mugs" },
            { value: "50+", label: "Brands" },
          ].map((stat) => (
            <div key={stat.label} className="card-chunk flex flex-col justify-center p-4 text-center">
              <p className="font-display text-2xl font-extrabold text-lime">{stat.value}</p>
              <p className="mt-1 font-mono text-[9px] uppercase tracking-wider text-content-muted">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="relative mt-12 rounded-chunk border border-content/15 bg-surface-soft p-8 text-center sm:p-12">
        <StarDoodle className="absolute left-6 top-6 h-7 w-7 text-hotpink" />
        <p className="display text-3xl sm:text-5xl">Let's make noise.</p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link href="/custom" className="btn-primary">Start a custom order</Link>
          <Link href="/shop" className="btn-outline">Shop ready-made</Link>
        </div>
      </div>
    </div>
  );
}
