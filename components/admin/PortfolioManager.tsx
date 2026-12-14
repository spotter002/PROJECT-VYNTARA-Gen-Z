"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ImageUploader } from "@/components/admin/ImageUploader";

type Item = {
  id: string;
  title: string;
  image: string;
  category: string;
  description: string | null;
  order: number;
  isPublished: boolean;
};

const CATEGORIES = ["Jerseys", "Tees", "Hoodies", "Caps", "Mugs", "Sneakers", "Vinyl"];

export function PortfolioManager({ initial }: { initial: Item[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [images, setImages] = useState<string[]>([]);
  const [form, setForm] = useState({ title: "", category: "Jerseys", description: "", order: 0, isPublished: true });
  const [saving, setSaving] = useState(false);

  async function add(event: React.FormEvent) {
    event.preventDefault();
    if (!images[0]) return toast.error("Add an image first");
    setSaving(true);
    try {
      const response = await fetch("/api/admin/portfolio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, image: images[0] }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Could not save");
      toast.success("Sample added");
      setForm({ title: "", category: "Jerseys", description: "", order: 0, isPublished: true });
      setImages([]);
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function toggle(item: Item) {
    const next = !item.isPublished;
    setItems((current) => current.map((row) => (row.id === item.id ? { ...row, isPublished: next } : row)));
    const response = await fetch(`/api/admin/portfolio/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished: next }),
    });
    if (!response.ok) {
      setItems(initial);
      toast.error("Could not update");
    }
  }

  async function remove(item: Item) {
    if (!confirm(`Delete "${item.title}"?`)) return;
    setItems((current) => current.filter((row) => row.id !== item.id));
    const response = await fetch(`/api/admin/portfolio/${item.id}`, { method: "DELETE" });
    if (!response.ok) {
      setItems(initial);
      toast.error("Could not delete");
      return;
    }
    toast.success("Deleted");
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_1.2fr]">
      <form onSubmit={add} className="h-fit rounded-chunk border border-content/10 bg-surface-soft p-4">
        <h2 className="mb-3 font-display text-base font-bold">Add a work sample</h2>
        <label className="field-label" htmlFor="portfolio-title">Title</label>
        <input
          id="portfolio-title"
          className="field mb-3"
          required
          value={form.title}
          onChange={(event) => setForm({ ...form, title: event.target.value })}
        />
        <label className="field-label">Image</label>
        <div className="mb-3">
          <ImageUploader value={images} onChange={setImages} max={1} />
        </div>
        <div className="mb-3 grid grid-cols-2 gap-2">
          <div>
            <label className="field-label" htmlFor="portfolio-cat">Category</label>
            <select
              id="portfolio-cat"
              className="field"
              value={form.category}
              onChange={(event) => setForm({ ...form, category: event.target.value })}
            >
              {CATEGORIES.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="portfolio-order">Order</label>
            <input
              id="portfolio-order"
              type="number"
              min={0}
              className="field"
              value={form.order}
              onChange={(event) => setForm({ ...form, order: Number(event.target.value) })}
            />
          </div>
        </div>
        <label className="field-label" htmlFor="portfolio-desc">Description</label>
        <textarea
          id="portfolio-desc"
          rows={2}
          className="field mb-3 resize-none"
          value={form.description}
          onChange={(event) => setForm({ ...form, description: event.target.value })}
        />
        <label className="mb-3 flex items-center gap-2 text-xs">
          <input
            type="checkbox"
            checked={form.isPublished}
            onChange={(event) => setForm({ ...form, isPublished: event.target.checked })}
            className="h-4 w-4 accent-lime"
          />
          Published
        </label>
        <button type="submit" disabled={saving} className="btn-primary w-full !py-3">
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          {saving ? "Saving…" : "Add sample"}
        </button>
      </form>

      <div className="rounded-chunk border border-content/10 bg-surface-soft p-4">
        <h2 className="mb-3 font-display text-base font-bold">Samples ({items.length})</h2>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {items.map((item) => (
            <li key={item.id} className="overflow-hidden rounded-xl border border-content/10">
              <div className="relative aspect-[4/5] bg-content/5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.image} alt={item.title} className="h-full w-full object-cover" />
              </div>
              <div className="p-2">
                <p className="truncate text-xs font-semibold">{item.title}</p>
                <p className="font-mono text-[8px] uppercase tracking-wider text-content-muted">
                  {item.category}
                </p>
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
                    aria-label={`Delete ${item.title}`}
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
    </div>
  );
}
