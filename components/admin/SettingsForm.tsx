"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

type Settings = {
  shopName: string;
  whatsappNumber: string;
  hours: string;
  freeDeliveryFrom: number;
  deliveryFee: number;
  instagram: string;
  tiktok: string;
};

export function SettingsForm({
  initial,
  totpEnabled,
}: {
  initial: Settings;
  totpEnabled: boolean;
}) {
  const router = useRouter();
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [twoFactor, setTwoFactor] = useState(totpEnabled);
  const [setup, setSetup] = useState<{ secret: string; qr: string } | null>(null);
  const [code, setCode] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shopName: form.shopName,
          whatsappNumber: form.whatsappNumber.replace(/\D/g, ""),
          hours: form.hours,
          freeDeliveryFrom: Number(form.freeDeliveryFrom),
          deliveryRules: undefined,
          deliveryFeeRules: { base: Number(form.deliveryFee) },
          socials: {
            instagram: form.instagram,
            tiktok: form.tiktok,
            whatsapp: `https://wa.me/${form.whatsappNumber.replace(/\D/g, "")}`,
          },
        }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Could not save settings");
      toast.success("Settings saved");
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function start2fa() {
    const response = await fetch("/api/admin/2fa", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "setup" }),
    });
    const data = (await response.json()) as { secret?: string; qr?: string; error?: string };
    if (!response.ok || !data.secret || !data.qr) {
      toast.error(data.error || "Could not start 2FA setup");
      return;
    }
    setSetup({ secret: data.secret, qr: data.qr });
  }

  async function enable2fa() {
    if (!setup) return;
    const response = await fetch("/api/admin/2fa", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "enable", secret: setup.secret, code }),
    });
    const data = (await response.json()) as { enabled?: boolean; error?: string };
    if (!response.ok) {
      toast.error(data.error || "Could not enable 2FA");
      return;
    }
    setTwoFactor(true);
    setSetup(null);
    setCode("");
    toast.success("Two-factor authentication enabled");
    router.refresh();
  }

  async function disable2fa() {
    const response = await fetch("/api/admin/2fa", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "disable" }),
    });
    if (!response.ok) {
      toast.error("Could not disable 2FA");
      return;
    }
    setTwoFactor(false);
    toast.success("2FA disabled");
    router.refresh();
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
      <form onSubmit={submit} className="rounded-chunk border border-content/10 bg-surface-soft p-4 sm:p-5">
        <h2 className="mb-4 font-display text-base font-bold">Shop settings</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="field-label" htmlFor="s-name">Shop name</label>
            <input
              id="s-name"
              className="field"
              required
              value={form.shopName}
              onChange={(event) => setForm({ ...form, shopName: event.target.value })}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="s-whatsapp">WhatsApp number</label>
            <input
              id="s-whatsapp"
              className="field"
              required
              placeholder="254712345678"
              value={form.whatsappNumber}
              onChange={(event) => setForm({ ...form, whatsappNumber: event.target.value })}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="s-hours">Hours</label>
            <input
              id="s-hours"
              className="field"
              value={form.hours}
              onChange={(event) => setForm({ ...form, hours: event.target.value })}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="s-free">Free delivery from (KES)</label>
            <input
              id="s-free"
              type="number"
              min={0}
              className="field"
              value={form.freeDeliveryFrom}
              onChange={(event) => setForm({ ...form, freeDeliveryFrom: Number(event.target.value) })}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="s-fee">Delivery fee (KES)</label>
            <input
              id="s-fee"
              type="number"
              min={0}
              className="field"
              value={form.deliveryFee}
              onChange={(event) => setForm({ ...form, deliveryFee: Number(event.target.value) })}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="s-ig">Instagram URL</label>
            <input
              id="s-ig"
              className="field"
              value={form.instagram}
              onChange={(event) => setForm({ ...form, instagram: event.target.value })}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="s-tt">TikTok URL</label>
            <input
              id="s-tt"
              className="field"
              value={form.tiktok}
              onChange={(event) => setForm({ ...form, tiktok: event.target.value })}
            />
          </div>
        </div>
        <button type="submit" disabled={saving} className="btn-primary mt-4 !py-3">
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          {saving ? "Saving…" : "Save settings"}
        </button>
      </form>

      <section className="rounded-chunk border border-content/10 bg-surface-soft p-4 sm:p-5">
        <h2 className="mb-1 flex items-center gap-2 font-display text-base font-bold">
          <ShieldCheck className="h-4 w-4 text-lime" /> Two-factor auth
        </h2>
        <p className="text-xs text-content-muted">
          Optional TOTP for this admin account. Codes come from any authenticator app.
        </p>

        {twoFactor ? (
          <div className="mt-4">
            <p className="rounded-xl border border-lime/40 bg-lime/5 p-3 text-xs text-lime">
              2FA is enabled on this account.
            </p>
            <button type="button" onClick={disable2fa} className="btn-outline mt-3 !py-2 text-[10px]">
              Disable 2FA
            </button>
          </div>
        ) : setup ? (
          <div className="mt-4">
            <p className="text-xs text-content-muted">Scan this with your authenticator, then enter the code.</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={setup.qr} alt="Two-factor authentication QR code" className="mt-2 h-44 w-44 rounded-xl bg-white p-2" />
            <p className="mt-2 break-all font-mono text-[9px] text-content-muted">{setup.secret}</p>
            <label className="field-label mt-3" htmlFor="tfa-code">6-digit code</label>
            <input
              id="tfa-code"
              inputMode="numeric"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              className="field tracking-[0.4em]"
            />
            <div className="mt-2 flex gap-2">
              <button type="button" onClick={enable2fa} className="btn-primary !py-2 text-[10px]">Enable</button>
              <button type="button" onClick={() => setSetup(null)} className="btn-outline !py-2 text-[10px]">Cancel</button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={start2fa} className="btn-outline mt-4 !py-2 text-[10px]">
            Set up 2FA
          </button>
        )}
      </section>
    </div>
  );
}
