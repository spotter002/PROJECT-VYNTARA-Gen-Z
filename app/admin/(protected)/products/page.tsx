import { prisma } from "@/lib/db";
import { ProductsTable } from "@/components/admin/ProductsTable";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({
    include: { category: { select: { name: true } }, variants: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <header className="mb-5">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-content-muted">Catalogue</p>
        <h1 className="display mt-1 text-4xl sm:text-5xl">Products.</h1>
        <p className="mt-1 text-sm text-content-muted">
          {products.length} products · manage stock, variants and images.
        </p>
      </header>
      <ProductsTable initialProducts={products} />
    </div>
  );
}
