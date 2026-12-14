import type { Metadata, Viewport } from "next";
import { Inter, Space_Mono, Unbounded } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers/Providers";
import { absoluteUrl } from "@/lib/utils";

const display = Unbounded({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const body = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const mono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-mono",
  display: "swap",
});

const shopName = process.env.NEXT_PUBLIC_SHOP_NAME || "Vyntara";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  ),
  title: {
    default: "Vyntara — Print. Press. Flex.",
    template: `%s · ${shopName}`,
  },
  description:
    "Nairobi's loudest branding shop. Custom tees, hoodies, jerseys, mugs, caps, sneakers, stickers and vinyl. Heat press + plotter, done right.",
  keywords: [
    "custom t-shirts Nairobi",
    "jersey printing Kenya",
    "heat press",
    "vinyl stickers Nairobi",
    "branded merchandise Kenya",
    "custom hoodies",
  ],
  authors: [{ name: "Vyntara" }],
  creator: "Vyntara",
  openGraph: {
    type: "website",
    locale: "en_KE",
    url: absoluteUrl("/"),
    siteName: shopName,
    title: "Vyntara — Print. Press. Flex.",
    description: "Wear your world. Custom print and vinyl from Nairobi.",
    images: [
      {
        url: "/images/site/og.webp",
        width: 1200,
        height: 630,
        alt: "Vyntara custom hoodie",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Vyntara — Print. Press. Flex.",
    description: "Custom merch, jerseys and vinyl. Made loud in Nairobi.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0B0B0F" },
    { media: "(prefers-color-scheme: light)", color: "#F5F3EE" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

const localBusiness = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: "Vyntara",
  image: absoluteUrl("/images/site/og.webp"),
  url: absoluteUrl("/"),
  telephone: "+254712345678",
  priceRange: "KES 400 – KES 22,000",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Ngong Road",
    addressLocality: "Nairobi",
    addressCountry: "KE",
  },
  geo: { "@type": "GeoCoordinates", latitude: -1.2921, longitude: 36.8219 },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "09:00",
      closes: "19:00",
    },
  ],
  sameAs: ["https://instagram.com/vyntara", "https://tiktok.com/@vyntara"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body className="font-sans antialiased">
        <Providers>{children}</Providers>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusiness) }}
        />
      </body>
    </html>
  );
}
