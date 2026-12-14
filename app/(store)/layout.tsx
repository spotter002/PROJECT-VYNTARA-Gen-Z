import type { ReactNode } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { HelpChat } from "@/components/chat/HelpChat";
import { CartProvider } from "@/components/cart/CartProvider";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { StoreEffects } from "@/components/layout/StoreEffects";
import { Analytics } from "@/components/analytics/Analytics";
import { getSiteSettings } from "@/lib/settings";

export default async function StoreLayout({ children }: { children: ReactNode }) {
  const settings = await getSiteSettings();

  return (
    <CartProvider>
      <StoreEffects />
      <Analytics />
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <main id="main" className="flex-1 pt-24">
          {children}
        </main>
        <Footer settings={settings} />
        <CartDrawer />
        <WhatsAppButton number={settings.whatsappNumber} />
        <HelpChat />
      </div>
    </CartProvider>
  );
}
