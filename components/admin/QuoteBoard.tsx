"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowUpRight, Mail, MessageCircle, Paperclip, X } from "lucide-react";
import { toast } from "sonner";
import { formatKES, whatsappLink } from "@/lib/utils";
import { QUOTE_STATUSES, type QuoteStatusValue } from "@/lib/order-statuses";

const COLUMNS: { key: QuoteStatusValue; label: string; accent: string }[] = [
  { key: "NEW", label: "New", accent: "border-hotpink" },
  { key: "CONTACTED", label: "Contacted", accent: "border-violet" },
  { key: "QUOTED", label: "Quoted", accent: "border-lime" },
  { key: "ACCEPTED", label: "Accepted", accent: "border-lime" },
  { key: "DONE", label: "Done", accent: "border-content/30" },
  { key: "DECLINED", label: "Declined", accent: "border-content/20" },
];

type Quote = {
  id: string;
  name: string;
  email: string;
  phone: string;
  serviceType: string;
  itemType: string;
  quantity: number;
  deadline: string | Date | null;
  description: string;
  colors: string | null;
  budgetRange: string | null;
  status: QuoteStatusValue;
  attachments: string[];
  adminNotes: string | null;
  createdAt: string | Date;
};

const LABELS: Record<QuoteStatusValue, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  QUOTED: "Quoted",
  ACCEPTED: "Accepted",
  DECLINED: "Declined",
  DONE: "Done",
};

export function QuoteBoard({ initialQuotes }: { initialQuotes: Quote[] }) {
  const router = useRouter();
  const [quotes, setQuotes] = useState(initialQuotes);
  const [dragging, setDragging] = useState<string | null>(null);
  const [active, setActive] = useState<Quote | null>(null);
  const [notes, setNotes] = useState("");
  const [reply, setReply] = useState("");
  const [saving, setSaving] = useState(false);

  async function patch(id: string, body: Record<string, unknown>) {
    const response = await fetch(`/api/admin/quotes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await response.json()) as { error?: string; quote?: Quote };
    if (!response.ok) throw new Error(data.error || "Update failed");
    return data.quote;
  }

  async function move(id: string, status: QuoteStatusValue) {
    const previous = quotes;
    setQuotes((current) =>
      current.map((quote) => (quote.id === id ? { ...quote, status } : quote))
    );
    try {
      await patch(id, { status });
      toast.success(`Moved to ${LABELS[status]}`);
      router.refresh();
    } catch (error) {
      setQuotes(previous);
      toast.error((error as Error).message);
    }
  }

  function open(quote: Quote) {
    setActive(quote);
    setNotes(quote.adminNotes ?? "");
    setReply("");
  }

  async function saveNotes() {
    if (!active) return;
    setSaving(true);
    try {
      await patch(active.id, { adminNotes: notes });
      setQuotes((current) =>
        current.map((quote) => (quote.id === active.id ? { ...quote, adminNotes: notes } : quote))
      );
      toast.success("Notes saved");
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function sendReply() {
    if (!active) return;
    if (reply.trim().length < 5) return toast.error("Write a reply first");
    setSaving(true);
    try {
      const response = await fetch(`/api/admin/quotes/${active.id}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: reply }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Could not send");
      toast.success("Reply emailed");
      setReply("");
      setQuotes((current) =>
        current.map((quote) =>
          quote.id === active.id && quote.status === "NEW"
            ? { ...quote, status: "CONTACTED" }
            : quote
        )
      );
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="overflow-x-auto pb-3">
        <div className="flex min-w-[1000px] gap-3">
          {COLUMNS.map((column) => {
            const columnQuotes = quotes.filter((quote) => quote.status === column.key);
            return (
              <section
                key={column.key}
                onDragOver={(event) => event.preventDefault()}
                onDrop={() => {
                  if (dragging) void move(dragging, column.key);
                  setDragging(null);
                }}
                className={`flex-1 rounded-chunk border-t-4 bg-surface-soft ${column.accent}`}
                aria-label={`${column.label} quotes`}
              >
                <header className="flex items-center justify-between px-3 py-2.5">
                  <h2 className="font-display text-sm font-bold">{column.label}</h2>
                  <span className="rounded-full bg-content/10 px-2 py-0.5 font-mono text-[9px]">
                    {columnQuotes.length}
                  </span>
                </header>
                <div className="space-y-2 px-2 pb-3">
                  {columnQuotes.map((quote) => (
                    <motion.button
                      key={quote.id}
                      type="button"
                      layout
                      draggable
                      onDragStart={() => setDragging(quote.id)}
                      onClick={() => open(quote)}
                      className="w-full cursor-grab rounded-xl border border-content/10 bg-surface p-3 text-left transition hover:border-lime active:cursor-grabbing"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold">{quote.name}</p>
                        <span className="font-mono text-[9px] uppercase text-content-muted">
                          {quote.quantity} pcs
                        </span>
                      </div>
                      <p className="mt-1 truncate text-[11px] text-content-muted">
                        {quote.serviceType} · {quote.itemType}
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="font-mono text-[8px] uppercase tracking-wider text-content-muted">
                          {quote.budgetRange ?? "No budget"}
                        </span>
                        <span className="flex items-center gap-1.5">
                          {quote.attachments.length > 0 && (
                            <Paperclip className="h-3 w-3 text-lime" aria-label="Has attachments" />
                          )}
                          {quote.deadline && (
                            <span className="font-mono text-[8px] text-hotpink">
                              {new Date(quote.deadline).toLocaleDateString("en-KE", {
                                day: "numeric",
                                month: "short",
                              })}
                            </span>
                          )}
                        </span>
                      </div>
                    </motion.button>
                  ))}
                  {columnQuotes.length === 0 && (
                    <p className="rounded-lg border border-dashed border-content/15 p-3 text-center text-[10px] text-content-muted">
                      Drop here
                    </p>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </div>

      {active && (
        <div className="fixed inset-0 z-[120] flex items-end justify-center bg-ink/70 p-3 backdrop-blur-sm sm:items-center" role="dialog" aria-modal="true" aria-label={`Quote from ${active.name}`}>
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-chunk border border-content/15 bg-surface p-5"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-wider text-lime">
                  {active.serviceType} · {active.quantity} pcs
                </p>
                <h2 className="font-display text-2xl font-bold">{active.name}</h2>
                <p className="text-xs text-content-muted">
                  {active.email} · {active.phone}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActive(null)}
                aria-label="Close quote"
                className="rounded-full border border-content/15 p-1.5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid gap-2 rounded-xl border border-content/10 p-3 text-xs sm:grid-cols-2">
              <p><span className="text-content-muted">Item:</span> {active.itemType}</p>
              <p><span className="text-content-muted">Budget:</span> {active.budgetRange ?? "—"}</p>
              <p><span className="text-content-muted">Colours:</span> {active.colors ?? "—"}</p>
              <p>
                <span className="text-content-muted">Deadline:</span>{" "}
                {active.deadline
                  ? new Date(active.deadline).toLocaleDateString("en-KE")
                  : "—"}
              </p>
            </div>

            <p className="mt-3 whitespace-pre-line rounded-xl bg-content/5 p-3 text-sm">
              {active.description}
            </p>

            {active.attachments.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {active.attachments.map((url) => (
                  <a
                    key={url}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 rounded-full border border-content/15 px-3 py-1.5 font-mono text-[9px] uppercase tracking-wider text-lime"
                  >
                    <ArrowUpRight className="h-3 w-3" /> Attachment
                  </a>
                ))}
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-2">
                <span className="font-mono text-[9px] uppercase tracking-wider text-content-muted">Status</span>
                <select
                  value={active.status}
                  onChange={(event) => {
                    const status = event.target.value as QuoteStatusValue;
                    setActive({ ...active, status });
                    void move(active.id, status);
                  }}
                  className="rounded-full border border-content/15 bg-surface-soft px-3 py-1.5 font-mono text-[10px] uppercase"
                >
                  {QUOTE_STATUSES.map((status) => (
                    <option key={status} value={status}>{LABELS[status]}</option>
                  ))}
                </select>
              </label>
              <a
                href={whatsappLink(
                  active.phone,
                  `Hi ${active.name}, this is Vyntara about your ${active.serviceType} quote.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline !px-3 !py-1.5 text-[9px]"
              >
                <MessageCircle className="h-3 w-3" /> WhatsApp
              </a>
              <a href={`mailto:${active.email}`} className="btn-outline !px-3 !py-1.5 text-[9px]">
                <Mail className="h-3 w-3" /> Email
              </a>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="quote-notes" className="field-label">Internal notes</label>
                <textarea
                  id="quote-notes"
                  rows={4}
                  className="field resize-none text-xs"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                />
                <button
                  type="button"
                  onClick={saveNotes}
                  disabled={saving}
                  className="btn-outline mt-2 !px-3 !py-1.5 text-[9px]"
                >
                  Save notes
                </button>
              </div>
              <div>
                <label htmlFor="quote-reply" className="field-label">Reply by email</label>
                <textarea
                  id="quote-reply"
                  rows={4}
                  className="field resize-none text-xs"
                  placeholder="Quote, questions, next steps…"
                  value={reply}
                  onChange={(event) => setReply(event.target.value)}
                />
                <button
                  type="button"
                  onClick={sendReply}
                  disabled={saving}
                  className="btn-primary mt-2 !px-3 !py-1.5 text-[9px]"
                >
                  Send reply
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
}
