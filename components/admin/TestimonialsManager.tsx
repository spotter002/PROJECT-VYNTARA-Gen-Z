"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ImageUploader } from "@/components/admin/ImageUploader";

type Testimonial = {
  id: string;
  name: string;
  image: string;
  text: string;
  rating: number;
  isPublished: boolean;
};

export function TestimonialsManager({ initial }: { initial: Testimonial[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [images, setImages] = useState<string[]>([]);
  const [form, setForm] = useState({ name: "", text: "", rating: 5, isPublished: true });
  const [saving, setSaving] = useState(false);

  async function add(event: React.FormEvent) {
    event.preventDefault();
    if (!images[0]) return toast.error("Add a portrait image");
    setSaving(true);
    try {
      const response = await fetch("/api/admin/testimonials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, image: images[0] }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Could not save");
      toast.success("Testimonial added");
      setForm({ name: "", text: "", rating: 5, isPublished: true });
      setImages([]);
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function toggle(item: Testimonial) {
    const next = !item.isPublished;
    setItems((current) => current.map((row) => (row.id === item.id ? { ...row, isPublished: next } : row)));
    const response = await fetch(`/api/admin/testimonials/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished: next }),
    });
    if (!response.ok) {
      setItems(initial);
      toast.error("Could not update");
    }
  }

  async function remove(item: Testimonial) {
    if (!confirm(`Delete testimonial from ${item.name}?`)) return;
    setItems((current) => current.filter((row) => row.id !== item.id));
    const response = await fetch(`/api/admin/testimonials/${item.id}`, { method: "DELETE" });
    if (!response.ok) {
      setItems(initial);
      toast.error("Could not delete");
    }
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_1.2fr]">
      <form onSubmit={add} className="h-fit rounded-chunk border border-content/10 bg-surface-soft p-4">
        <h2 className="mb-3 font-display text-base font-bold">Add testimonial</h2>
        <label className="field-label" htmlFor="t-name">Customer name</label>
        <input
          id="t-name"
          className="field mb-3"
          required
          value={form.name}
          onChange={(event) => setForm({ ...form, name: event.target.value })}
        />
        <label className="field-label">Portrait</label>
        <div className="mb-3">
          <ImageUploader value={images} onChange={setImages} max={1} />
        </div>
        <label className="field-label" htmlFor="t-text">Quote</label>
        <textarea
          id="t-text"
          rows={3}
          className="field mb-3 resize-none"
          required
          value={form.text}
          onChange={(event) => setForm({ ...form, text: event.target.value })}
        />
        <div className="mb-3 flex items-center gap-3">
          <label className="field-label !mb-0" htmlFor="t-rating">Rating</label>
          <select
            id="t-rating"
            className="field !w-auto"
            value={form.rating}
            onChange={(event) => setForm({ ...form, rating: Number(event.target.value) })}
          >
            {[5, 4, 3, 2, 1].map((rating) => (
              <option key={rating} value={rating}>{rating} stars</option>
            ))}
          </select>
          <label className="flex items-center gap-1.5 text-xs">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(event) => setForm({ ...form, isPublished: event.target.checked })}
              className="h-4 w-4 accent-lime"
            />
            Published
          </label>
        </div>
        <button type="submit" disabled={saving} className="btn-primary w-full !py-3">
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          {saving ? "Saving…" : "Add testimonial"}
        </button>
      </form>

      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item.id} className="flex gap-3 rounded-chunk border border-content/10 bg-surface-soft p-3">
            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full border border-lime">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="font-semibold">{item.name}</p>
                <span className="flex" aria-label={`${item.rating} stars`}>
                  {Array.from({ length: item.rating }).map((_, index) => (
                    <Star key={index} className="h-2.5 w-2.5 fill-lime text-lime" />
                  ))}
                </span>
              </div>
              <p className="mt-1 line-clamp-2 text-xs text-content-muted">{item.text}</p>
              <div className="mt-1.5 flex gap-1">
                <button
                  type="button"
                  onClick={() => toggle(item)}
                  className={`rounded-full border px-2 py-0.5 font-mono text-[8px] uppercase ${
                    item.isPublished ? "border-lime text-lime" : "border-content/20 text-content-muted"
                  }`}
                >
                  {item.isPublished ? "Live" : "Hidden"}
                </button>
                <button
                  type="button"
                  onClick={() => remove(item)}
                  aria-label={`Delete testimonial from ${item.name}`}
                  className="ml-auto rounded-full border border-content/15 p-1 text-hotpink"
                >
                  <Trash2 className="h-2.5 w-2.5" />
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
