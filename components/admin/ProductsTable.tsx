"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  Archive,
  Copy,
  Download,
  Pencil,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { formatKES } from "@/lib/utils";

type Row = {
  id: string;
  name: string;
  slug: string;
  basePrice: number;
  images: string[];
  isActive: boolean;
  isArchived: boolean;
  isFeatured: boolean;
  stockStatus: string;
  category: { name: string };
  variants: { id: string; stock: number; sku: string }[];
};

export function ProductsTable({ initialProducts }: { initialProducts: Row[] }) {
  const router = useRouter();
  const [products, setProducts] = useState(initialProducts);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const filtered = products.filter(
    (product) =>
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      product.slug.includes(search.toLowerCase()) ||
      product.category.name.toLowerCase().includes(search.toLowerCase())
  );

  async function call(url: string, method: string, body?: unknown) {
    const response = await fetch(url, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = (await response.json().catch(() => ({}))) as {
      error?: string;
      product?: { id: string };
      archived?: boolean;
      deleted?: boolean;
    };
    if (!response.ok) throw new Error(data.error || "Request failed");
    return data;
  }

  async function duplicate(product: Row) {
    setBusy(product.id);
    try {
      await call(`/api/admin/products/${product.id}/duplicate`, "POST");
      toast.success("Product duplicated (hidden)");
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(null);
    }
  }

  async function archive(product: Row) {
    if (!confirm(`Archive "${product.name}"? It will be hidden from the shop.`)) return;
    setBusy(product.id);
    setProducts((current) =>
      current.map((row) =>
        row.id === product.id ? { ...row, isActive: false, isArchived: true } : row
      )
    );
    try {
      await call(`/api/admin/products/${product.id}`, "PATCH", { isArchived: true, isActive: false });
      toast.success("Archived");
    } catch (error) {
      setProducts(products);
      toast.error((error as Error).message);
    } finally {
      setBusy(null);
    }
  }

  async function remove(product: Row) {
    if (!confirm(`Delete "${product.name}"? Products with orders are archived instead.`)) return;
    setBusy(product.id);
    try {
      const data = await call(`/api/admin/products/${product.id}`, "DELETE");
      setProducts((current) => current.filter((row) => row.id !== product.id));
      toast.success(data.archived ? "Archived (referenced by orders)" : "Deleted");
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(null);
    }
  }

  async function bulkArchive() {
    if (selected.size === 0) return;
    if (!confirm(`Archive ${selected.size} product(s)?`)) return;
    const ids = [...selected];
    setProducts((current) =>
      current.map((row) =>
        ids.includes(row.id) ? { ...row, isActive: false, isArchived: true } : row
      )
    );
    for (const id of ids) {
      await call(`/api/admin/products/${id}`, "PATCH", { isArchived: true, isActive: false }).catch(
        () => undefined
      );
    }
    setSelected(new Set());
    toast.success("Archived selected products");
  }

  async function importCsv(file: File) {
    setImporting(true);
    try {
      const csv = await file.text();
      const response = await fetch("/api/admin/products/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ csv }),
      });
      const data = (await response.json()) as {
        error?: string;
        created?: number;
        skipped?: { row: string; reason: string }[];
      };
      if (!response.ok) throw new Error(data.error || "Import failed");
      toast.success(`${data.created} product(s) imported`, {
        description: data.skipped?.length
          ? `${data.skipped.length} skipped: ${data.skipped[0].reason}`
          : undefined,
      });
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setImporting(false);
    }
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search products…"
          aria-label="Search products"
          className="field max-w-xs !py-2 text-xs"
        />
        <div className="ml-auto flex flex-wrap gap-1.5">
          {selected.size > 0 && (
            <button type="button" onClick={bulkArchive} className="btn-outline !px-3 !py-2 text-[9px]">
              <Archive className="h-3 w-3" /> Archive ({selected.size})
            </button>
          )}
          <a href="/api/admin/products/export" className="btn-outline !px-3 !py-2 text-[9px]">
            <Download className="h-3 w-3" /> CSV
          </a>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={importing}
            className="btn-outline !px-3 !py-2 text-[9px]"
          >
            <Upload className="h-3 w-3" /> {importing ? "Importing…" : "Import"}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,text/csv"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void importCsv(file);
              event.target.value = "";
            }}
          />
          <Link href="/admin/products/new" className="btn-primary !px-3 !py-2 text-[9px]">
            + New product
          </Link>
        </div>
      </div>

      <div className="overflow-x-auto rounded-chunk border border-content/10 bg-surface-soft">
        <table className="w-full min-w-[720px] text-left text-sm">
          <caption className="sr-only">Products</caption>
          <thead className="border-b border-content/10 font-mono text-[9px] uppercase tracking-wider text-content-muted">
            <tr>
              <th className="p-3">
                <input
                  type="checkbox"
                  aria-label="Select all products"
                  checked={selected.size === filtered.length && filtered.length > 0}
                  onChange={(event) =>
                    setSelected(
                      event.target.checked ? new Set(filtered.map((row) => row.id)) : new Set()
                    )
                  }
                  className="h-3.5 w-3.5 accent-lime"
                />
              </th>
              <th className="p-3">Product</th>
              <th className="p-3">Category</th>
              <th className="p-3">Price</th>
              <th className="p-3">Stock</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-content/10">
            {filtered.map((product) => (
              <tr key={product.id} className="hover:bg-content/5">
                <td className="p-3">
                  <input
                    type="checkbox"
                    aria-label={`Select ${product.name}`}
                    checked={selected.has(product.id)}
                    onChange={(event) => {
                      const next = new Set(selected);
                      if (event.target.checked) next.add(product.id);
                      else next.delete(product.id);
                      setSelected(next);
                    }}
                    className="h-3.5 w-3.5 accent-lime"
                  />
                </td>
                <td className="p-3">
                  <div className="flex items-center gap-2.5">
                    <div className="h-10 w-8 shrink-0 overflow-hidden rounded bg-content/10">
                      {product.images[0] && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={product.images[0]} alt="" className="h-full w-full object-cover" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-medium">{product.name}</p>
                      <p className="font-mono text-[9px] text-content-muted">{product.slug}</p>
                    </div>
                  </div>
                </td>
                <td className="p-3 text-xs text-content-muted">{product.category.name}</td>
                <td className="p-3 font-mono text-xs">{formatKES(product.basePrice)}</td>
                <td className="p-3 font-mono text-xs">
                  {product.variants.reduce((sum, variant) => sum + variant.stock, 0)}
                </td>
                <td className="p-3">
                  <span
                    className={`rounded-full border px-2 py-0.5 font-mono text-[8px] uppercase tracking-wider ${
                      product.isArchived
                        ? "border-content/20 text-content-muted"
                        : product.isActive
                          ? "border-lime text-lime"
                          : "border-hotpink text-hotpink"
                    }`}
                  >
                    {product.isArchived ? "Archived" : product.isActive ? "Live" : "Hidden"}
                  </span>
                </td>
                <td className="p-3">
                  <div className="flex justify-end gap-1">
                    <Link
                      href={`/admin/products/${product.id}`}
                      aria-label={`Edit ${product.name}`}
                      className="rounded-lg border border-content/15 p-1.5 hover:border-lime hover:text-lime"
                    >
                      <Pencil className="h-3 w-3" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => duplicate(product)}
                      disabled={busy === product.id}
                      aria-label={`Duplicate ${product.name}`}
                      className="rounded-lg border border-content/15 p-1.5 hover:border-violet hover:text-violet"
                    >
                      <Copy className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => archive(product)}
                      aria-label={`Archive ${product.name}`}
                      className="rounded-lg border border-content/15 p-1.5 hover:border-hotpink hover:text-hotpink"
                    >
                      <Archive className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(product)}
                      aria-label={`Delete ${product.name}`}
                      className="rounded-lg border border-content/15 p-1.5 hover:border-hotpink hover:text-hotpink"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="p-8 text-center text-sm text-content-muted">
                  No products match that search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
