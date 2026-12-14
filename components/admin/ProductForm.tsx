"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { cn, formatKES, slugify } from "@/lib/utils";

type Category = { id: string; name: string };

export type AdminProductData = {
  id?: string;
  name: string;
  slug: string;
  description: string;
  basePrice: number;
  compareAtPrice: number | null;
  categoryId: string;
  images: string[];
  altText: string;
  isCustomizable: boolean;
  isFeatured: boolean;
  isActive: boolean;
  stockStatus: string;
  variants: {
    id?: string;
    size: string;
    color: string;
    sku: string;
    price: number | null;
    stock: number;
  }[];
};

const EMPTY: AdminProductData = {
  name: "",
  slug: "",
  description: "",
  basePrice: 1000,
  compareAtPrice: null,
  categoryId: "",
  images: [],
  altText: "",
  isCustomizable: false,
  isFeatured: false,
  isActive: true,
  stockStatus: "IN_STOCK",
  variants: [{ size: "", color: "", sku: "", price: null, stock: 10 }],
};

export function ProductForm({
  initial,
  categories,
}: {
  initial?: AdminProductData;
  categories: Category[];
}) {
  const router = useRouter();
  const [form, setForm] = useState<AdminProductData>(
    initial ?? { ...EMPTY, categoryId: categories[0]?.id ?? "" }
  );
  const [slugTouched, setSlugTouched] = useState(Boolean(initial?.slug));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEdit = Boolean(initial?.id);

  function set<K extends keyof AdminProductData>(key: K, value: AdminProductData[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function updateName(name: string) {
    setForm((current) => ({
      ...current,
      name,
      slug: slugTouched ? current.slug : slugify(name),
    }));
  }

  function updateVariant(index: number, patch: Partial<AdminProductData["variants"][number]>) {
    setForm((current) => ({
      ...current,
      variants: current.variants.map((variant, i) =>
        i === index ? { ...variant, ...patch } : variant
      ),
    }));
  }

  function addVariant() {
    const index = form.variants.length + 1;
    setForm((current) => ({
      ...current,
      variants: [
        ...current.variants,
        {
          size: "",
          color: "",
          sku: `${current.slug || "vyn"}-${index}`.toUpperCase(),
          price: null,
          stock: 10,
        },
      ],
    }));
  }

  function removeVariant(index: number) {
    setForm((current) => ({
      ...current,
      variants: current.variants.filter((_, i) => i !== index),
    }));
  }

  const previewImage = form.images[0];

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = {
        ...form,
        compareAtPrice: form.compareAtPrice || null,
        altText: form.altText || undefined,
        variants: form.variants.map((variant, index) => ({
          ...(variant.id ? { id: variant.id } : {}),
          size: variant.size || null,
          color: variant.color || null,
          sku: variant.sku || `${form.slug}-${index + 1}`,
          price: variant.price || null,
          stock: Number(variant.stock) || 0,
        })),
      };

      const response = await fetch(
        isEdit ? `/api/admin/products/${initial!.id}` : "/api/admin/products",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Could not save product");
      toast.success(isEdit ? "Product updated" : "Product created");
      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      setSaving(false);
    }
  }

  const previewPrice = useMemo(() => {
    const variantPrice = form.variants.find((variant) => variant.price)?.price;
    return variantPrice || form.basePrice;
  }, [form]);

  return (
    <form onSubmit={submit} className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
      <div className="space-y-5">
        <section className="rounded-chunk border border-content/10 bg-surface-soft p-4 sm:p-5">
          <h2 className="mb-4 font-display text-base font-bold">Basics</h2>
          <div className="space-y-3">
            <div>
              <label className="field-label" htmlFor="p-name">Name</label>
              <input
                id="p-name"
                className="field"
                required
                value={form.name}
                onChange={(event) => updateName(event.target.value)}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="p-slug">Slug</label>
              <input
                id="p-slug"
                className="field font-mono text-xs"
                required
                pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                value={form.slug}
                onChange={(event) => {
                  setSlugTouched(true);
                  set("slug", event.target.value);
                }}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="p-desc">Description</label>
              <textarea
                id="p-desc"
                rows={4}
                className="field resize-none"
                required
                minLength={10}
                value={form.description}
                onChange={(event) => set("description", event.target.value)}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="p-alt">Alt text (accessibility)</label>
              <input
                id="p-alt"
                className="field"
                placeholder="Black cotton t-shirt with lime print"
                value={form.altText}
                onChange={(event) => set("altText", event.target.value)}
              />
            </div>
          </div>
        </section>

        <section className="rounded-chunk border border-content/10 bg-surface-soft p-4 sm:p-5">
          <h2 className="mb-4 font-display text-base font-bold">Pricing & category</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="field-label" htmlFor="p-price">Base price (KES)</label>
              <input
                id="p-price"
                type="number"
                min={1}
                required
                className="field"
                value={form.basePrice}
                onChange={(event) => set("basePrice", Number(event.target.value))}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="p-compare">Compare at</label>
              <input
                id="p-compare"
                type="number"
                min={1}
                className="field"
                value={form.compareAtPrice ?? ""}
                onChange={(event) =>
                  set("compareAtPrice", event.target.value ? Number(event.target.value) : null)
                }
              />
            </div>
            <div>
              <label className="field-label" htmlFor="p-stock">Stock status</label>
              <select
                id="p-stock"
                className="field"
                value={form.stockStatus}
                onChange={(event) => set("stockStatus", event.target.value)}
              >
                {["IN_STOCK", "LOW_STOCK", "OUT_OF_STOCK", "MADE_TO_ORDER"].map((status) => (
                  <option key={status} value={status}>{status.replace(/_/g, " ")}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="mt-3">
            <label className="field-label" htmlFor="p-category">Category</label>
            <select
              id="p-category"
              className="field"
              required
              value={form.categoryId}
              onChange={(event) => set("categoryId", event.target.value)}
            >
              {categories.map((category) => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
          </div>

          <div className="mt-4 flex flex-wrap gap-4">
            {[
              { key: "isActive" as const, label: "Active (visible in shop)" },
              { key: "isCustomizable" as const, label: "Customisable" },
              { key: "isFeatured" as const, label: "Featured" },
            ].map((toggle) => (
              <label key={toggle.key} className="flex cursor-pointer items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={form[toggle.key]}
                  onChange={(event) => set(toggle.key, event.target.checked)}
                  className="h-4 w-4 accent-lime"
                />
                {toggle.label}
              </label>
            ))}
          </div>
        </section>

        <section className="rounded-chunk border border-content/10 bg-surface-soft p-4 sm:p-5">
          <h2 className="mb-4 font-display text-base font-bold">Images</h2>
          <ImageUploader value={form.images} onChange={(images) => set("images", images)} />
        </section>

        <section className="rounded-chunk border border-content/10 bg-surface-soft p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-base font-bold">Variants</h2>
            <button type="button" onClick={addVariant} className="btn-outline !px-3 !py-1.5 text-[9px]">
              <Plus className="h-3 w-3" /> Add
            </button>
          </div>
          <div className="space-y-2">
            {form.variants.map((variant, index) => (
              <div key={variant.id ?? index} className="grid grid-cols-2 gap-1.5 rounded-xl border border-content/10 p-2 sm:grid-cols-6">
                <input
                  aria-label={`Variant ${index + 1} size`}
                  placeholder="Size"
                  className="field !py-1.5 text-xs"
                  value={variant.size}
                  onChange={(event) => updateVariant(index, { size: event.target.value })}
                />
                <input
                  aria-label={`Variant ${index + 1} colour`}
                  placeholder="Colour"
                  className="field !py-1.5 text-xs"
                  value={variant.color}
                  onChange={(event) => updateVariant(index, { color: event.target.value })}
                />
                <input
                  aria-label={`Variant ${index + 1} SKU`}
                  placeholder="SKU"
                  className="field col-span-2 !py-1.5 font-mono text-[10px]"
                  value={variant.sku}
                  onChange={(event) => updateVariant(index, { sku: event.target.value })}
                />
                <input
                  aria-label={`Variant ${index + 1} price override`}
                  type="number"
                  placeholder="Price"
                  className="field !py-1.5 text-xs"
                  value={variant.price ?? ""}
                  onChange={(event) =>
                    updateVariant(index, {
                      price: event.target.value ? Number(event.target.value) : null,
                    })
                  }
                />
                <div className="flex gap-1">
                  <input
                    aria-label={`Variant ${index + 1} stock`}
                    type="number"
                    min={0}
                    className="field !py-1.5 text-xs"
                    value={variant.stock}
                    onChange={(event) => updateVariant(index, { stock: Number(event.target.value) })}
                  />
                  <button
                    type="button"
                    onClick={() => removeVariant(index)}
                    aria-label={`Remove variant ${index + 1}`}
                    className="grid place-items-center rounded-lg border border-content/15 px-2 text-hotpink"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}
            {form.variants.length === 0 && (
              <p className="text-xs text-content-muted">
                No variants — the base price and stock status will be used.
              </p>
            )}
          </div>
        </section>

        {error && <p role="alert" className="rounded-xl bg-hotpink/10 p-3 text-sm text-hotpink">{error}</p>}

        <div className="flex flex-wrap gap-2">
          <button type="submit" disabled={saving} className="btn-primary flex-1 !py-3.5">
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {saving ? "Saving…" : isEdit ? "Save changes" : "Create product"}
          </button>
          <Link href="/admin/products" className="btn-outline">Cancel</Link>
        </div>
      </div>

      <aside className="xl:sticky xl:top-8 xl:self-start">
        <p className="label-mono mb-2 text-content-muted">Live card preview</p>
        <div className="rounded-chunk border border-content/10 bg-surface-soft p-3">
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-content/5">
            {previewImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={previewImage} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="grid h-full place-items-center text-xs text-content-muted">No image</div>
            )}
            <span
              className={cn(
                "absolute left-2 top-2 rounded-full px-2 py-1 font-mono text-[8px] uppercase tracking-wider",
                form.isActive ? "bg-lime text-ink" : "bg-hotpink text-ink"
              )}
            >
              {form.isActive ? "Live" : "Hidden"}
            </span>
            {form.isFeatured && (
              <span className="sticker absolute right-2 top-2 -rotate-3">Drop</span>
            )}
          </div>
          <div className="mt-3 flex items-start justify-between gap-2">
            <div>
              <p className="font-display text-sm font-bold">{form.name || "Product name"}</p>
              <p className="font-mono text-[8px] uppercase tracking-wider text-content-muted">
                {categories.find((category) => category.id === form.categoryId)?.name ?? "Category"}
              </p>
            </div>
            <p className="font-mono text-xs">{formatKES(previewPrice || 0)}</p>
          </div>
        </div>
      </aside>
    </form>
  );
}
