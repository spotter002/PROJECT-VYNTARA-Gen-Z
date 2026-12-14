import Link from "next/link";
import { Instagram, MessageCircle, Music2 } from "lucide-react";
import type { PublicSettings } from "@/lib/settings";

export function Footer({ settings }: { settings: PublicSettings }) {
  const socials = [
    { href: settings.socials.instagram ?? "https://instagram.com", label: "Instagram", Icon: Instagram },
    { href: settings.socials.tiktok ?? "https://tiktok.com", label: "TikTok", Icon: Music2 },
    { href: settings.socials.whatsapp ?? "https://wa.me/254712345678", label: "WhatsApp", Icon: MessageCircle },
  ];

  return (
    <footer className="relative overflow-hidden border-t border-content/10 bg-surface-soft">
      <div className="container-x py-14 sm:py-20">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="font-display text-2xl font-extrabold uppercase tracking-tight">
              Vyntara
            </p>
            <p className="mt-2 max-w-[24ch] text-sm text-content-muted">
              Print, press, vinyl. Made loud in Nairobi.
            </p>
            <p className="label-mono mt-6 text-content-muted">{settings.hours}</p>
          </div>

          <nav aria-label="Shop links">
            <p className="label-mono mb-4 text-content-muted">Shop</p>
            <ul className="space-y-2 text-sm">
              {[
                ["All products", "/shop"],
                ["Tees", "/shop?category=t-shirts"],
                ["Hoodies", "/shop?category=hoodies"],
                ["Jerseys", "/shop?category=jerseys"],
                ["Stickers & vinyl", "/shop?category=vinyl"],
              ].map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="link-underline text-content-muted hover:text-content">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Company links">
            <p className="label-mono mb-4 text-content-muted">Studio</p>
            <ul className="space-y-2 text-sm">
              {[
                ["Custom order", "/custom"],
                ["Our work", "/work"],
                ["About", "/about"],
                ["Contact", "/contact"],
                ["Privacy", "/privacy"],
              ].map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="link-underline text-content-muted hover:text-content">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="label-mono mb-4 text-content-muted">Say hi</p>
            <ul className="space-y-3">
              {socials.map(({ href, label, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-2 text-sm text-content-muted transition hover:text-content"
                  >
                    <span className="grid h-8 w-8 place-items-center rounded-full border border-content/15 transition group-hover:animate-wiggle group-hover:border-lime group-hover:text-lime">
                      <Icon className="h-4 w-4" />
                    </span>
                    {label}
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-6 font-mono text-[10px] uppercase leading-relaxed tracking-wider text-content-muted">
              {settings.whatsappNumber.replace(/^254/, "+254 ")}
              <br />
              Nairobi, Kenya
            </p>
          </div>
        </div>

      </div>

      <div className="w-full select-none overflow-hidden px-2 sm:px-4" aria-hidden="true">
        <div className="group relative w-full">
          <p className="whitespace-nowrap font-display text-[10vw] font-extrabold uppercase leading-[0.8] tracking-[-0.06em] text-stroke transition-colors duration-500 group-hover:text-lime group-hover:[-webkit-text-stroke:0px] sm:text-[12vw]">
            VYNTARA
          </p>
        </div>
      </div>

      <div className="container-x pb-14 sm:pb-20">
        <div className="mt-8 flex flex-col gap-2 border-t border-content/10 pt-6 font-mono text-[10px] uppercase tracking-wider text-content-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Vyntara. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-content">
              Privacy
            </Link>
            <Link href="/admin" className="hover:text-content">
              Studio login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
