"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Pencil, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { slugify } from "@/lib/utils";

type Category = {
  id: string;
  name: string;
  slug: string;
  image: string | null;
  order: number;
  _count: { products: number };
};

export function CategoriesManager({ initial }: { initial: Category[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState({ name: "", slug: "", image: "", order: 0 });
  const [saving, setSaving] = useState(false);

  function load(category?: Category) {
    if (category) {
      setEditing(category);
      setForm({
        name: category.name,
        slug: category.slug,
        image: category.image ?? "",
        order: category.order,
      });
    } else {
      setEditing(null);
      setForm({ name: "", slug: "", image: "", order: items.length + 1 });
    }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        slug: form.slug || slugify(form.name),
        image: form.image || null,
        order: Number(form.order) || 0,
      };
      const response = await fetch(
        editing ? `/api/admin/categories/${editing.id}` : "/api/admin/categories",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Could not save category");
      toast.success(editing ? "Category updated" : "Category created");
      load();
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(category: Category) {
    if (!confirm(`Delete "${category.name}"?`)) return;
    const response = await fetch(`/api/admin/categories/${category.id}`, { method: "DELETE" });
    const data = (await response.json()) as { error?: string };
    if (!response.ok) {
      toast.error(data.error || "Could not delete");
      return;
    }
    setItems((current) => current.filter((row) => row.id !== category.id));
    toast.success("Deleted");
    router.refresh();
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1.4fr]">
      <form onSubmit={submit} className="h-fit rounded-chunk border border-content/10 bg-surface-soft p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-base font-bold">
            {editing ? `Edit ${editing.name}` : "New category"}
          </h2>
          {editing && (
            <button type="button" onClick={() => load()} aria-label="Cancel edit" className="rounded-full border border-content/15 p-1">
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
        <label className="field-label" htmlFor="c-name">Name</label>
        <input
          id="c-name"
          className="field mb-3"
          required
          value={form.name}
          onChange={(event) =>
            setForm({
              ...form,
              name: event.target.value,
              slug: editing ? form.slug : slugify(event.target.value),
            })
          }
        />
        <label className="field-label" htmlFor="c-slug">Slug</label>
        <input
          id="c-slug"
          className="field mb-3 font-mono text-xs"
          required
          pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
          value={form.slug}
          onChange={(event) => setForm({ ...form, slug: event.target.value })}
        />
        <label className="field-label" htmlFor="c-image">Image URL</label>
        <input
          id="c-image"
          className="field mb-3"
          placeholder="https://…"
          value={form.image}
          onChange={(event) => setForm({ ...form, image: event.target.value })}
        />
        <label className="field-label" htmlFor="c-order">Order</label>
        <input
          id="c-order"
          type="number"
          min={0}
          className="field mb-4"
          value={form.order}
          onChange={(event) => setForm({ ...form, order: Number(event.target.value) })}
        />
        <button type="submit" disabled={saving} className="btn-primary w-full !py-3">
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          {saving ? "Saving…" : editing ? "Save changes" : "Create category"}
        </button>
      </form>

      <div className="rounded-chunk border border-content/10 bg-surface-soft p-4">
        <ul className="divide-y divide-content/10">
          {items.map((category) => (
            <li key={category.id} className="flex items-center gap-3 py-3">
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-content/10">
                {category.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={category.image} alt="" className="h-full w-full object-cover" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{category.name}</p>
                <p className="font-mono text-[9px] uppercase tracking-wider text-content-muted">
                  {category.slug} · {category._count.products} products · #{category.order}
                </p>
              </div>
              <button
                type="button"
                onClick={() => load(category)}
                aria-label={`Edit ${category.name}`}
                className="rounded-lg border border-content/15 p-1.5 hover:border-lime hover:text-lime"
              >
                <Pencil className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => remove(category)}
                aria-label={`Delete ${category.name}`}
                className="rounded-lg border border-content/15 p-1.5 hover:border-hotpink hover:text-hotpink"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
