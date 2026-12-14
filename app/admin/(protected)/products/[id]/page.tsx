import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { prisma } from "@/lib/db";
import { ProductForm } from "@/components/admin/ProductForm";

export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    prisma.product.findUnique({ where: { id }, include: { variants: true } }),
    prisma.category.findMany({ orderBy: { order: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!product) notFound();

  return (
    <div>
      <Link href="/admin/products" className="mb-3 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-content-muted hover:text-lime">
        <ChevronLeft className="h-3 w-3" /> Products
      </Link>
      <header className="mb-5 flex flex-wrap items-end justify-between gap-2">
        <h1 className="display text-4xl">Edit product.</h1>
        <Link href={`/shop/${product.slug}`} className="font-mono text-[10px] uppercase tracking-wider text-lime hover:underline">
          View in shop →
        </Link>
      </header>
      <ProductForm
        categories={categories}
        initial={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          description: product.description,
          basePrice: product.basePrice,
          compareAtPrice: product.compareAtPrice,
          categoryId: product.categoryId,
          images: product.images,
          altText: product.altText ?? "",
          isCustomizable: product.isCustomizable,
          isFeatured: product.isFeatured,
          isActive: product.isActive,
          stockStatus: product.stockStatus,
          variants: product.variants.map((variant) => ({
            id: variant.id,
            size: variant.size ?? "",
            color: variant.color ?? "",
            sku: variant.sku,
            price: variant.price,
            stock: variant.stock,
          })),
        }}
      />
    </div>
  );
}
