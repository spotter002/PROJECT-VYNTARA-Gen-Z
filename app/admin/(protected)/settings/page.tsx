import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/guards";
import { SettingsForm } from "@/components/admin/SettingsForm";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const session = await getAdminSession();
  const [settings, user] = await Promise.all([
    prisma.siteSettings.findUnique({ where: { id: "main" } }),
    session ? prisma.user.findUnique({ where: { id: session.userId } }) : null,
  ]);

  const socials = (settings?.socials as Record<string, string> | null) ?? {};
  const rules = (settings?.deliveryFeeRules as Record<string, number> | null) ?? {};

  return (
    <div>
      <header className="mb-5">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-content-muted">Configure</p>
        <h1 className="display mt-1 text-4xl sm:text-5xl">Settings.</h1>
      </header>
      <SettingsForm
        totpEnabled={Boolean(user?.totpEnabled)}
        initial={{
          shopName: settings?.shopName ?? "Vyntara",
          whatsappNumber: settings?.whatsappNumber ?? "254712345678",
          hours: settings?.hours ?? "Mon–Sat · 9am–7pm EAT",
          freeDeliveryFrom: settings?.freeDeliveryFrom ?? 5000,
          deliveryFee: rules.base ?? 300,
          instagram: socials.instagram ?? "",
          tiktok: socials.tiktok ?? "",
        }}
      />
    </div>
  );
}
