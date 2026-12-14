"use client";

import { useCallback, useState } from "react";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { Turnstile } from "@/components/ui/Turnstile";

export function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", message: "", consent: false, honeypot: "" });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [captchaToken, setCaptchaToken] = useState<string | undefined>();
  const onToken = useCallback((token: string | undefined) => setCaptchaToken(token), []);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!form.consent) return setError("Please accept the privacy terms.");
    setSending(true);
    setError(null);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, captchaToken }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Could not send message");
      setSent(true);
      toast.success("Message sent — we'll reply soon.");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <div className="rounded-chunk border border-lime/40 bg-lime/5 p-8 text-center">
        <p className="font-display text-2xl font-bold">Message landed.</p>
        <p className="mt-2 text-sm text-content-muted">
          We usually reply within a few hours during studio time.
        </p>
        <button
          type="button"
          onClick={() => {
            setSent(false);
            setForm({ name: "", email: "", message: "", consent: false, honeypot: "" });
          }}
          className="btn-outline mt-5 !py-2 text-[10px]"
        >
          Send another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="field-label">Name</label>
          <input
            id="contact-name"
            className="field"
            autoComplete="name"
            required
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
          />
        </div>
        <div>
          <label htmlFor="contact-email" className="field-label">Email</label>
          <input
            id="contact-email"
            type="email"
            className="field"
            autoComplete="email"
            required
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
          />
        </div>
      </div>
      <div>
        <label htmlFor="contact-message" className="field-label">Message</label>
        <textarea
          id="contact-message"
          rows={4}
          className="field resize-none"
          required
          minLength={5}
          value={form.message}
          onChange={(event) => setForm({ ...form, message: event.target.value })}
        />
      </div>
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
        value={form.honeypot}
        onChange={(event) => setForm({ ...form, honeypot: event.target.value })}
      />
      <label className="flex cursor-pointer items-start gap-2 text-xs text-content-muted">
        <input
          type="checkbox"
          checked={form.consent}
          onChange={(event) => setForm({ ...form, consent: event.target.checked })}
          className="mt-0.5 h-4 w-4 accent-lime"
        />
        <span>I agree to Vyntara storing this message to reply, per the privacy policy.</span>
      </label>
      <Turnstile onToken={onToken} />
      {error && <p className="text-sm text-hotpink">{error}</p>}
      <button type="submit" disabled={sending} className="btn-primary w-full !py-4">
        {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        {sending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
