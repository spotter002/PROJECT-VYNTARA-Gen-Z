"use client";

import { useCallback, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { SERVICES, COLORS } from "@/lib/constants";
import { MiniMockup } from "@/components/custom/MiniMockup";
import { UploadDropzone, type Attachment } from "@/components/custom/UploadDropzone";
import { Turnstile } from "@/components/ui/Turnstile";
import { burstConfetti } from "@/lib/confetti";
import { cn } from "@/lib/utils";

const STEPS = ["Service", "Item", "Design", "Details", "Contact"];
const BUDGETS = ["Under 10k", "10k–25k", "25k–50k", "50k–100k", "100k+"];

export function QuoteWizard({
  initialService,
  initialItem,
}: {
  initialService?: string;
  initialItem?: string;
}) {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [captchaToken, setCaptchaToken] = useState<string | undefined>();
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [form, setForm] = useState({
    serviceType: initialService || "Merch",
    itemType: initialItem || "",
    quantity: "10",
    description: "",
    colors: [] as string[],
    deadline: "",
    budgetRange: "10k–25k",
    name: "",
    email: "",
    phone: "",
    consent: false,
    honeypot: "",
  });

  const onToken = useCallback((token: string | undefined) => setCaptchaToken(token), []);
  const onUploaded = useCallback((items: Attachment[]) => setAttachments(items), []);

  function go(next: number) {
    setDirection(next > step ? 1 : -1);
    setStep(next);
    setError(null);
  }

  function next() {
    if (step === 0 && !form.serviceType) return setError("Pick a service.");
    if (step === 1) {
      if (form.itemType.trim().length < 2) return setError("What are we making?");
      const qty = Number(form.quantity);
      if (!Number.isInteger(qty) || qty < 1) return setError("Enter a quantity of 1 or more.");
    }
    if (step === 3 && form.description.trim().length < 10) {
      return setError("Tell us a bit more — at least 10 characters.");
    }
    if (step === 3 && form.deadline) {
      if (new Date(form.deadline).getTime() < Date.now()) {
        return setError("Deadline needs to be in the future.");
      }
    }
    if (step < STEPS.length - 1) go(step + 1);
  }

  function toggleColor(name: string) {
    setForm((current) => ({
      ...current,
      colors: current.colors.includes(name)
        ? current.colors.filter((color) => color !== name)
        : [...current.colors, name].slice(0, 4),
    }));
  }

  async function submit() {
    if (!form.name.trim()) return setError("Your name, please.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return setError("Valid email required.");
    if (!/^(?:\+?254|0)7\d{8}$/.test(form.phone.replace(/[\s()-]/g, "")))
      return setError("Enter a valid Kenyan phone number.");
    if (!form.consent) return setError("Please accept the privacy terms.");

    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone,
          serviceType: form.serviceType,
          itemType: form.itemType.trim(),
          quantity: Number(form.quantity),
          deadline: form.deadline || undefined,
          description: form.description.trim(),
          colors: form.colors.join(", ") || undefined,
          budgetRange: form.budgetRange,
          attachments: attachments.map((item) => item.url),
          consent: true,
          honeypot: form.honeypot,
          captchaToken,
        }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Could not send quote");
      setDone(true);
      setTimeout(() => burstConfetti(window.innerWidth / 2, window.innerHeight * 0.3), 200);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="mx-auto max-w-lg rounded-chunk border border-content/15 bg-surface-soft p-8 text-center"
      >
        <div className="mx-auto grid h-20 w-20 place-items-center rounded-full border-2 border-ink bg-lime text-ink shadow-hard">
          <Check className="h-9 w-9" strokeWidth={3} />
        </div>
        <h2 className="display mt-6 text-4xl">We're on it.</h2>
        <p className="mt-3 text-sm text-content-muted">
          Your brief is in. We'll reach out within 24h with a mockup and quote — usually
          sooner on WhatsApp.
        </p>
        <div className="mt-6 rounded-2xl border border-content/10 p-4 text-left text-xs text-content-muted">
          <p className="font-mono uppercase tracking-wider text-lime">{form.serviceType}</p>
          <p className="mt-1 text-sm text-content">
            {form.itemType} · {form.quantity} pcs
          </p>
          <p className="mt-1">{form.name} · {form.email} · {form.phone}</p>
        </div>
        <a href="/shop" className="btn-primary mt-6">
          Browse the shop
        </a>
      </motion.div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:gap-12">
      <div>
        <ol className="mb-8 flex items-center gap-1.5" aria-label="Quote progress">
          {STEPS.map((label, index) => (
            <li key={label} className="flex flex-1 items-center gap-1.5">
              <span
                className={cn(
                  "grid h-6 w-6 shrink-0 place-items-center rounded-full border font-mono text-[9px] font-bold",
                  index < step
                    ? "border-lime bg-lime text-ink"
                    : index === step
                      ? "border-lime text-lime"
                      : "border-content/20 text-content-muted"
                )}
                aria-current={index === step ? "step" : undefined}
              >
                {index < step ? <Check className="h-3 w-3" /> : index + 1}
              </span>
              {index < STEPS.length - 1 && (
                <div className="h-[2px] flex-1 overflow-hidden bg-content/10">
                  <motion.div
                    className="h-full bg-lime"
                    animate={{ width: step > index ? "100%" : "0%" }}
                    transition={{ duration: 0.35 }}
                  />
                </div>
              )}
            </li>
          ))}
        </ol>
        <p className="label-mono mb-2 text-content-muted">
          Step {step + 1} of {STEPS.length} · {STEPS[step]}
        </p>

        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            initial={{ x: direction * 60, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: direction * -60, opacity: 0 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          >
            {step === 0 && (
              <div>
                <h2 className="display text-3xl sm:text-4xl">What are we making?</h2>
                <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                  {SERVICES.map((service) => (
                    <button
                      key={service.id}
                      type="button"
                      onClick={() => setForm({ ...form, serviceType: service.id })}
                      aria-pressed={form.serviceType === service.id}
                      className={cn(
                        "group rounded-2xl border p-4 text-left transition",
                        form.serviceType === service.id
                          ? "border-lime bg-lime/5 shadow-hard-sm"
                          : "border-content/15 hover:border-lime/50"
                      )}
                    >
                      <span className="text-xl" aria-hidden="true">
                        {service.emoji}
                      </span>
                      <span className="mt-2 block font-display text-sm font-bold">
                        {service.title}
                      </span>
                      <span className="mt-0.5 block text-xs text-content-muted">
                        {service.line}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-4">
                <h2 className="display text-3xl sm:text-4xl">What and how many?</h2>
                <div>
                  <label htmlFor="item" className="field-label">Item / job</label>
                  <input
                    id="item"
                    className="field"
                    placeholder="e.g. 22 football kits with names"
                    value={form.itemType}
                    onChange={(event) => setForm({ ...form, itemType: event.target.value })}
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="qty" className="field-label">Quantity</label>
                    <input
                      id="qty"
                      type="number"
                      min={1}
                      inputMode="numeric"
                      className="field"
                      value={form.quantity}
                      onChange={(event) => setForm({ ...form, quantity: event.target.value })}
                    />
                  </div>
                  <div>
                    <label htmlFor="budget" className="field-label">Budget (KES)</label>
                    <select
                      id="budget"
                      className="field"
                      value={form.budgetRange}
                      onChange={(event) => setForm({ ...form, budgetRange: event.target.value })}
                    >
                      {BUDGETS.map((budget) => (
                        <option key={budget} value={budget}>{budget}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <p className="rounded-xl bg-lime/10 p-3 text-[11px] text-content-muted">
                  Bulk pricing kicks in from 20 pieces. Not sure? Give us a range — we'll
                  make it work.
                </p>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <h2 className="display text-3xl sm:text-4xl">Drop your design.</h2>
                <p className="text-sm text-content-muted">
                  Upload a logo, sketch, or reference. No file? No stress — describe it next.
                </p>
                <UploadDropzone onUploaded={onUploaded} />
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <h2 className="display text-3xl sm:text-4xl">Colours & timing.</h2>
                <fieldset>
                  <legend className="field-label">Colours</legend>
                  <div className="flex flex-wrap gap-2">
                    {COLORS.map((color) => (
                      <button
                        key={color.name}
                        type="button"
                        onClick={() => toggleColor(color.name)}
                        aria-pressed={form.colors.includes(color.name)}
                        className={cn(
                          "flex items-center gap-2 rounded-full border px-3 py-2 font-mono text-[10px] uppercase tracking-wider transition",
                          form.colors.includes(color.name)
                            ? "border-lime text-lime"
                            : "border-content/20 hover:border-lime/60"
                        )}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-content/30"
                          style={{ background: color.hex }}
                        />
                        {color.name}
                      </button>
                    ))}
                  </div>
                </fieldset>
                <div>
                  <label htmlFor="deadline" className="field-label">Deadline (optional)</label>
                  <input
                    id="deadline"
                    type="date"
                    className="field"
                    min={new Date(Date.now() + 86400000).toISOString().slice(0, 10)}
                    value={form.deadline}
                    onChange={(event) => setForm({ ...form, deadline: event.target.value })}
                  />
                </div>
                <div>
                  <label htmlFor="description" className="field-label">The idea</label>
                  <textarea
                    id="description"
                    rows={4}
                    className="field resize-none"
                    placeholder="Names, numbers, placement, deadline, anything we should know…"
                    value={form.description}
                    onChange={(event) => setForm({ ...form, description: event.target.value })}
                  />
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4">
                <h2 className="display text-3xl sm:text-4xl">Where do we reach you?</h2>
                <div>
                  <label htmlFor="quote-name" className="field-label">Name</label>
                  <input
                    id="quote-name"
                    className="field"
                    autoComplete="name"
                    value={form.name}
                    onChange={(event) => setForm({ ...form, name: event.target.value })}
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="quote-email" className="field-label">Email</label>
                    <input
                      id="quote-email"
                      type="email"
                      className="field"
                      autoComplete="email"
                      value={form.email}
                      onChange={(event) => setForm({ ...form, email: event.target.value })}
                    />
                  </div>
                  <div>
                    <label htmlFor="quote-phone" className="field-label">Phone / WhatsApp</label>
                    <input
                      id="quote-phone"
                      className="field"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder="07XX XXX XXX"
                      value={form.phone}
                      onChange={(event) => setForm({ ...form, phone: event.target.value })}
                    />
                  </div>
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
                  <span>
                    I agree to Vyntara storing these details to respond to my quote, per the{" "}
                    <a href="/privacy" className="text-lime underline">privacy policy</a>.
                  </span>
                </label>
                <Turnstile onToken={onToken} />
                <p className="font-mono text-[10px] uppercase tracking-wider text-content-muted">
                  Attachments: {attachments.length}
                </p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {error && <p className="mt-4 text-sm text-hotpink" role="alert">{error}</p>}

        <div className="mt-6 flex gap-3">
          {step > 0 && (
            <button type="button" onClick={() => go(step - 1)} className="btn-outline flex-1">
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
          )}
          {step < STEPS.length - 1 ? (
            <button type="button" onClick={next} className="btn-primary flex-[1.6]">
              Continue <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={submit}
              disabled={submitting || !form.consent}
              className="btn-primary flex-[1.6] !py-4"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Sending…
                </>
              ) : (
                "Send my brief ✦"
              )}
            </button>
          )}
        </div>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
        <MiniMockup
          service={form.serviceType}
          itemType={form.itemType}
          quantity={form.quantity}
          colors={form.colors}
        />
        <div className="rounded-2xl border border-content/15 p-4 text-xs text-content-muted">
          <p className="font-display text-sm font-bold text-content">No commitment.</p>
          <p className="mt-1">
            You approve a mockup and final price before we press anything. Replies within
            24h, Mon–Sat.
          </p>
          {form.itemType && (
            <p className="mt-3 font-mono text-[10px] uppercase tracking-wider text-lime">
              {form.serviceType} · {form.quantity || 0} pcs
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}
