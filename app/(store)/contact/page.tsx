import type { Metadata } from "next";
import { Clock, Instagram, MapPin, MessageCircle, Music2 } from "lucide-react";
import { ContactForm } from "@/components/contact/ContactForm";
import { getSiteSettings } from "@/lib/settings";
import { whatsappLink } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact",
  description: "Find Vyntara on Ngong Road, Nairobi. WhatsApp, Instagram, TikTok and studio hours.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const whatsapp = whatsappLink(settings.whatsappNumber, "Hi Vyntara! I have a question.");

  return (
    <div className="container-x pb-24 pt-8">
      <header className="mb-10">
        <p className="label-mono text-hotpink">Contact</p>
        <h1 className="display mt-2 text-5xl sm:text-7xl">Say hi.</h1>
      </header>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="space-y-4">
          <div className="overflow-hidden rounded-chunk border border-content/15">
            <iframe
              title="Vyntara studio location on Google Maps"
              src="https://www.google.com/maps?q=Ngong+Road,+Nairobi,+Kenya&output=embed"
              className="h-[320px] w-full grayscale transition hover:grayscale-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="card-chunk p-4">
              <MapPin className="h-5 w-5 text-lime" />
              <p className="mt-2 font-display text-sm font-bold">Studio</p>
              <p className="mt-0.5 text-xs text-content-muted">Ngong Road, Nairobi</p>
            </div>
            <div className="card-chunk p-4">
              <Clock className="h-5 w-5 text-lime" />
              <p className="mt-2 font-display text-sm font-bold">Hours</p>
              <p className="mt-0.5 text-xs text-content-muted">{settings.hours}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn-outline !py-2.5 text-[10px]">
              <MessageCircle className="h-4 w-4" /> WhatsApp
            </a>
            <a
              href={settings.socials.instagram ?? "https://instagram.com/vyntara"}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline !py-2.5 text-[10px]"
            >
              <Instagram className="h-4 w-4" /> Instagram
            </a>
            <a
              href={settings.socials.tiktok ?? "https://tiktok.com/@vyntara"}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline !py-2.5 text-[10px]"
            >
              <Music2 className="h-4 w-4" /> TikTok
            </a>
          </div>
        </div>

        <div className="card-chunk p-5 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold">Quick message</h2>
          <p className="mb-5 mt-1 text-sm text-content-muted">
            For quotes with files, use the{" "}
            <a href="/custom" className="text-lime underline">custom order form</a>.
          </p>
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
