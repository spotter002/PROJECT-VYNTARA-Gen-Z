import Link from "next/link";
import { prisma } from "@/lib/db";
import { ProductForm } from "@/components/admin/ProductForm";
import { ChevronLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const categories = await prisma.category.findMany({
    orderBy: { order: "asc" },
    select: { id: true, name: true },
  });

  return (
    <div>
      <Link href="/admin/products" className="mb-3 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-content-muted hover:text-lime">
        <ChevronLeft className="h-3 w-3" /> Products
      </Link>
      <header className="mb-5">
        <h1 className="display text-4xl">Add product.</h1>
        <p className="mt-1 text-sm text-content-muted">It stays hidden until you toggle it live.</p>
      </header>
      {categories.length === 0 ? (
        <p className="rounded-chunk border border-dashed border-content/20 p-8 text-sm text-content-muted">
          Create a category first.
        </p>
      ) : (
        <ProductForm categories={categories} />
      )}
    </div>
  );
}
