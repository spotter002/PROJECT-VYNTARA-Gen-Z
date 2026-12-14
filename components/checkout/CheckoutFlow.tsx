"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CreditCard,
  Loader2,
  Lock,
  Smartphone,
} from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/cart/CartProvider";
import { Turnstile } from "@/components/ui/Turnstile";
import { cn, formatKES } from "@/lib/utils";

const STEPS = ["Details", "Payment", "Review"];
const FREE_DELIVERY = 5000;
const DELIVERY_FEE = 300;

type Stage = "form" | "waiting" | "redirecting";

type Address = { street: string; area: string; city: string; notes: string };

export function CheckoutFlow() {
  const router = useRouter();
  const { items, subtotal, clear, hydrated } = useCart();

  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [stage, setStage] = useState<Stage>("form");
  const [provider, setProvider] = useState<"MPESA" | "CARD">("MPESA");
  const [captchaToken, setCaptchaToken] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);
  const [simulated, setSimulated] = useState(false);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const pollAttempts = useRef(0);

  const [form, setForm] = useState({
    customerName: "",
    phone: "",
    email: "",
    deliveryMethod: "DELIVERY" as "DELIVERY" | "PICKUP",
    address: { street: "", area: "", city: "Nairobi", notes: "" } as Address,
    notes: "",
    consent: false,
    honeypot: "",
  });

  const estimatedDelivery =
    form.deliveryMethod === "PICKUP" || subtotal >= FREE_DELIVERY ? 0 : DELIVERY_FEE;
  const estimatedTotal = subtotal + estimatedDelivery;

  const onToken = useCallback((token: string | undefined) => setCaptchaToken(token), []);

  const pollStatus = useCallback(
    async (reference: string) => {
      try {
        const response = await fetch(
          `/api/payments/mpesa/status?order=${encodeURIComponent(reference)}`,
          { cache: "no-store" }
        );
        const data = (await response.json()) as { status?: string };
        if (data.status === "SUCCESS") {
          clear();
          router.push(`/checkout/success?order=${encodeURIComponent(reference)}`);
          return true;
        }
        if (data.status === "FAILED" || data.status === "CANCELLED") {
          setError(
            data.status === "CANCELLED"
              ? "The M-Pesa prompt was cancelled. You can retry."
              : "M-Pesa payment failed. Please try again."
          );
          setStage("form");
          return true;
        }
      } catch {
        // transient network error — keep polling
      }
      return false;
    },
    [clear, router]
  );

  useEffect(() => {
    if (stage !== "waiting" || !orderNumber) return;
    const interval = setInterval(async () => {
      pollAttempts.current += 1;
      const finished = await pollStatus(orderNumber);
      if (finished || pollAttempts.current > 40) {
        clearInterval(interval);
        if (!finished) setError("Payment timed out. Check your M-Pesa messages or retry.");
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [stage, orderNumber, pollStatus]);

  function go(next: number) {
    setDirection(next > step ? 1 : -1);
    setStep(next);
  }

  function validateDetails() {
    if (form.customerName.trim().length < 2) return "Enter your full name.";
    if (!/^(?:\+?254|0)7\d{8}$/.test(form.phone.replace(/[\s()-]/g, "")))
      return "Enter a valid Kenyan phone number.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return "Enter a valid email.";
    if (form.deliveryMethod === "DELIVERY" && !form.address.street.trim())
      return "Add a delivery street or building.";
    if (form.deliveryMethod === "DELIVERY" && !form.address.area.trim())
      return "Add your delivery area.";
    return null;
  }

  function nextFromDetails() {
    const message = validateDetails();
    if (message) {
      setError(message);
      return;
    }
    setError(null);
    go(1);
  }

  async function submitPayment() {
    if (!form.consent) {
      setError("Please accept the order and privacy terms.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: form.customerName.trim(),
          phone: form.phone,
          email: form.email.trim(),
          deliveryMethod: form.deliveryMethod,
          address: form.address,
          notes: form.notes.trim() || undefined,
          paymentProvider: provider,
          consent: true,
          items: items.map((item) => ({
            productId: item.productId,
            variantId: item.variantId,
            qty: item.qty,
            customizationNote: item.customizationNote,
          })),
          honeypot: form.honeypot,
          captchaToken,
        }),
      });

      const data = (await response.json()) as {
        error?: string;
        orderNumber?: string;
        redirectUrl?: string;
        simulated?: boolean;
      };

      if (!response.ok || !data.orderNumber) {
        throw new Error(data.error || "Could not start checkout");
      }

      setOrderNumber(data.orderNumber);
      setSimulated(Boolean(data.simulated));

      if (data.redirectUrl) {
        setStage("redirecting");
        window.location.href = data.redirectUrl;
        return;
      }

      setStage("waiting");
      toast.success("M-Pesa request sent");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  async function simulatePayment() {
    if (!orderNumber) return;
    await fetch("/api/payments/mpesa/simulate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderNumber }),
    }).catch(() => undefined);
  }

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-xl py-20 text-center">
        <Loader2 className="mx-auto h-6 w-6 animate-spin text-lime" />
      </div>
    );
  }

  if (items.length === 0 && stage === "form") {
    return (
      <div className="mx-auto max-w-lg rounded-chunk border border-dashed border-content/20 p-10 text-center">
        <h1 className="display text-3xl">Nothing to check out.</h1>
        <p className="mt-2 text-sm text-content-muted">Your bag is empty — let's fix that.</p>
        <Link href="/shop" className="btn-primary mt-6">
          Shop the drops
        </Link>
      </div>
    );
  }

  if (stage === "waiting") {
    return (
      <div className="mx-auto max-w-md rounded-chunk border border-content/15 bg-surface-soft p-8 text-center">
        <motion.div
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ duration: 1.4, repeat: Infinity }}
          className="mx-auto grid h-20 w-20 place-items-center rounded-full border-2 border-lime bg-lime/10"
        >
          <Smartphone className="h-9 w-9 text-lime" />
        </motion.div>
        <h2 className="display mt-6 text-3xl">Check your phone 📲</h2>
        <p className="mt-3 text-sm text-content-muted">
          Enter your M-Pesa PIN on the prompt sent to your phone to pay{" "}
          <strong className="text-content">{formatKES(estimatedTotal)}</strong>.
        </p>
        <div className="mt-6 flex items-center justify-center gap-2 font-mono text-[10px] uppercase tracking-widest text-content-muted">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-lime" />
          Waiting for confirmation
        </div>
        {orderNumber && (
          <p className="mt-5 font-mono text-[11px] tracking-wider text-content-muted">
            Order {orderNumber}
          </p>
        )}
        {simulated && (
          <div className="mt-6 rounded-xl border border-dashed border-hotpink/50 p-3">
            <p className="text-[11px] text-content-muted">
              Development mode: no Daraja credentials, so the STK push is simulated.
            </p>
            <button type="button" onClick={simulatePayment} className="btn-outline mt-3 !py-2 text-[10px]">
              Simulate payment
            </button>
          </div>
        )}
        {error && <p className="mt-4 text-sm text-hotpink">{error}</p>}
        <button
          type="button"
          onClick={() => {
            setStage("form");
            setError(null);
          }}
          className="mt-6 font-mono text-[10px] uppercase tracking-widest text-content-muted underline"
        >
          Cancel and edit
        </button>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-12">
      <div>
        <ol className="mb-8 flex items-center gap-2" aria-label="Checkout progress">
          {STEPS.map((label, index) => (
            <li key={label} className="flex flex-1 items-center gap-2">
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "grid h-7 w-7 place-items-center rounded-full border font-mono text-[10px] font-bold transition-colors",
                    index < step
                      ? "border-lime bg-lime text-ink"
                      : index === step
                        ? "border-lime text-lime"
                        : "border-content/20 text-content-muted"
                  )}
                  aria-current={index === step ? "step" : undefined}
                >
                  {index < step ? <Check className="h-3.5 w-3.5" /> : index + 1}
                </span>
                <span
                  className={cn(
                    "hidden font-mono text-[10px] uppercase tracking-wider sm:block",
                    index === step ? "text-content" : "text-content-muted"
                  )}
                >
                  {label}
                </span>
              </div>
              {index < STEPS.length - 1 && (
                <div className="relative h-[2px] flex-1 overflow-hidden bg-content/10">
                  <motion.div
                    className="absolute inset-y-0 left-0 bg-lime"
                    animate={{ width: step > index ? "100%" : "0%" }}
                    transition={{ duration: 0.4 }}
                  />
                </div>
              )}
            </li>
          ))}
        </ol>

        <div className="relative overflow-hidden">
          <AnimatePresence mode="wait" initial={false} custom={direction}>
            <motion.div
              key={step}
              custom={direction}
              initial={{ x: direction * 60, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: direction * -60, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              {step === 0 && (
                <div className="space-y-4">
                  <h1 className="display text-3xl sm:text-4xl">Who's it for?</h1>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="field-label" htmlFor="name">Full name</label>
                      <input
                        id="name"
                        className="field"
                        autoComplete="name"
                        value={form.customerName}
                        onChange={(event) =>
                          setForm({ ...form, customerName: event.target.value })
                        }
                      />
                    </div>
                    <div>
                      <label className="field-label" htmlFor="phone">Phone (M-Pesa)</label>
                      <input
                        id="phone"
                        className="field"
                        inputMode="tel"
                        autoComplete="tel"
                        placeholder="07XX XXX XXX"
                        value={form.phone}
                        onChange={(event) => setForm({ ...form, phone: event.target.value })}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="field-label" htmlFor="email">Email</label>
                    <input
                      id="email"
                      type="email"
                      className="field"
                      autoComplete="email"
                      value={form.email}
                      onChange={(event) => setForm({ ...form, email: event.target.value })}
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

                  <fieldset>
                    <legend className="field-label">Delivery</legend>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {[
                        { id: "DELIVERY", title: "Delivery", note: `Nairobi · ${formatKES(DELIVERY_FEE)} (free over 5k)` },
                        { id: "PICKUP", title: "Pickup", note: "Ngong Road studio · free" },
                      ].map((option) => (
                        <label
                          key={option.id}
                          className={cn(
                            "cursor-pointer rounded-2xl border p-4 transition",
                            form.deliveryMethod === option.id
                              ? "border-lime bg-lime/5"
                              : "border-content/15 hover:border-content/30"
                          )}
                        >
                          <input
                            type="radio"
                            name="deliveryMethod"
                            className="sr-only"
                            checked={form.deliveryMethod === option.id}
                            onChange={() =>
                              setForm({
                                ...form,
                                deliveryMethod: option.id as "DELIVERY" | "PICKUP",
                              })
                            }
                          />
                          <span className="font-display text-sm font-bold">{option.title}</span>
                          <span className="mt-1 block text-xs text-content-muted">{option.note}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  {form.deliveryMethod === "DELIVERY" && (
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="field-label" htmlFor="street">Street / building</label>
                        <input
                          id="street"
                          className="field"
                          autoComplete="address-line1"
                          value={form.address.street}
                          onChange={(event) =>
                            setForm({
                              ...form,
                              address: { ...form.address, street: event.target.value },
                            })
                          }
                        />
                      </div>
                      <div>
                        <label className="field-label" htmlFor="area">Area</label>
                        <input
                          id="area"
                          className="field"
                          autoComplete="address-line2"
                          placeholder="Kilimani"
                          value={form.address.area}
                          onChange={(event) =>
                            setForm({
                              ...form,
                              address: { ...form.address, area: event.target.value },
                            })
                          }
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="field-label" htmlFor="notes">Order notes (optional)</label>
                    <textarea
                      id="notes"
                      rows={2}
                      className="field resize-none"
                      placeholder="Names, numbers, deadlines…"
                      value={form.notes}
                      onChange={(event) => setForm({ ...form, notes: event.target.value })}
                    />
                  </div>

                  {error && <p className="text-sm text-hotpink">{error}</p>}

                  <button type="button" onClick={nextFromDetails} className="btn-primary w-full !py-4">
                    Continue to payment <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-4">
                  <h2 className="display text-3xl sm:text-4xl">How are you paying?</h2>
                  <div className="space-y-3">
                    <label
                      className={cn(
                        "flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition",
                        provider === "MPESA" ? "border-lime bg-lime/5" : "border-content/15"
                      )}
                    >
                      <input
                        type="radio"
                        name="provider"
                        className="sr-only"
                        checked={provider === "MPESA"}
                        onChange={() => setProvider("MPESA")}
                      />
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-lime text-ink">
                        <Smartphone className="h-5 w-5" />
                      </span>
                      <span>
                        <span className="flex items-center gap-2 font-display text-sm font-bold">
                          M-Pesa <span className="sticker !px-2 !py-0.5 !text-[8px]">Instant</span>
                        </span>
                        <span className="mt-1 block text-xs text-content-muted">
                          STK push to your phone. Approve with your PIN.
                        </span>
                      </span>
                    </label>

                    <label
                      className={cn(
                        "flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition",
                        provider === "CARD" ? "border-lime bg-lime/5" : "border-content/15"
                      )}
                    >
                      <input
                        type="radio"
                        name="provider"
                        className="sr-only"
                        checked={provider === "CARD"}
                        onChange={() => setProvider("CARD")}
                      />
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-violet text-paper">
                        <CreditCard className="h-5 w-5" />
                      </span>
                      <span>
                        <span className="flex items-center gap-2 font-display text-sm font-bold">
                          Card
                        </span>
                        <span className="mt-1 block text-xs text-content-muted">
                          Visa / Mastercard secured by Paystack.
                        </span>
                      </span>
                    </label>
                  </div>

                  <p className="flex items-center gap-1.5 text-[11px] text-content-muted">
                    <Lock className="h-3 w-3 text-lime" /> Encrypted, verified server-side. We
                    never store card details.
                  </p>

                  <div className="flex gap-3">
                    <button type="button" onClick={() => go(0)} className="btn-outline flex-1">
                      <ArrowLeft className="h-4 w-4" /> Back
                    </button>
                    <button type="button" onClick={() => go(2)} className="btn-primary flex-1">
                      Review <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <h2 className="display text-3xl sm:text-4xl">Last look.</h2>
                  <div className="rounded-2xl border border-content/15 bg-surface-soft p-4 text-sm">
                    <p className="font-display font-bold">{form.customerName}</p>
                    <p className="text-content-muted">{form.phone} · {form.email}</p>
                    <p className="mt-1 text-content-muted">
                      {form.deliveryMethod === "DELIVERY"
                        ? `${form.address.street}, ${form.address.area}, ${form.address.city}`
                        : "Pickup · Ngong Road studio"}
                    </p>
                    <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-lime">
                      Paying with {provider === "MPESA" ? "M-Pesa" : "Card"}
                    </p>
                  </div>

                  <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                    {items.map((item) => (
                      <div
                        key={`${item.productId}-${item.variantId ?? "base"}`}
                        className="flex items-center gap-3 rounded-xl border border-content/10 p-2"
                      >
                        <div className="relative h-12 w-10 overflow-hidden rounded-lg">
                          <Image src={item.image} alt="" fill sizes="40px" className="object-cover" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold">{item.name}</p>
                          <p className="font-mono text-[10px] text-content-muted">
                            {[item.size, item.color].filter(Boolean).join(" / ") || "One size"} × {item.qty}
                          </p>
                        </div>
                        <p className="font-mono text-xs">{formatKES(item.price * item.qty)}</p>
                      </div>
                    ))}
                  </div>

                  <label className="flex cursor-pointer items-start gap-2 text-xs text-content-muted">
                    <input
                      type="checkbox"
                      checked={form.consent}
                      onChange={(event) => setForm({ ...form, consent: event.target.checked })}
                      className="mt-0.5 h-4 w-4 accent-lime"
                    />
                    <span>
                      I agree to the{" "}
                      <Link href="/privacy" className="text-lime underline">
                        privacy policy
                      </Link>{" "}
                      and Vyntara's order terms. My data is used only to fulfil this order.
                    </span>
                  </label>

                  <Turnstile onToken={onToken} />

                  {error && <p className="text-sm text-hotpink">{error}</p>}

                  <div className="flex gap-3">
                    <button type="button" onClick={() => go(1)} className="btn-outline flex-1">
                      <ArrowLeft className="h-4 w-4" /> Back
                    </button>
                    <button
                      type="button"
                      onClick={submitPayment}
                      disabled={submitting || !form.consent}
                      className="btn-primary flex-[1.4] !py-4"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" /> Starting…
                        </>
                      ) : (
                        <>Pay {formatKES(estimatedTotal)}</>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <aside className="h-fit rounded-chunk border border-content/15 bg-surface-soft p-5 lg:sticky lg:top-28">
        <h2 className="font-display text-lg font-bold">Your bag</h2>
        <ul className="mt-4 space-y-3">
          {items.map((item) => (
            <li key={`${item.productId}-${item.variantId ?? "base"}`} className="flex items-center gap-3">
              <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-lg">
                <Image src={item.image} alt={item.name} fill sizes="48px" className="object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold">{item.name}</p>
                <p className="font-mono text-[10px] uppercase text-content-muted">
                  {[item.size, item.color].filter(Boolean).join(" / ") || "One size"} · ×{item.qty}
                </p>
              </div>
              <p className="font-mono text-xs">{formatKES(item.price * item.qty)}</p>
            </li>
          ))}
        </ul>
        <div className="mt-5 space-y-2 border-t border-content/10 pt-4 text-sm">
          <div className="flex justify-between text-content-muted">
            <span>Subtotal</span>
            <span className="font-mono text-content">{formatKES(subtotal)}</span>
          </div>
          <div className="flex justify-between text-content-muted">
            <span>Delivery</span>
            <span className="font-mono text-content">
              {estimatedDelivery === 0 ? "Free" : formatKES(estimatedDelivery)}
            </span>
          </div>
          <div className="flex justify-between border-t border-content/10 pt-2 font-display text-base font-bold">
            <span>Total</span>
            <span className="font-mono">{formatKES(estimatedTotal)}</span>
          </div>
        </div>
        {subtotal < FREE_DELIVERY && form.deliveryMethod === "DELIVERY" && (
          <p className="mt-3 rounded-xl bg-lime/10 p-3 text-[11px] text-content-muted">
            Add {formatKES(FREE_DELIVERY - subtotal)} more for free delivery.
          </p>
        )}
      </aside>
    </div>
  );
}
