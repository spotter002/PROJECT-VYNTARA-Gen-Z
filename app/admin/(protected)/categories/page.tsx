import { prisma } from "@/lib/db";
import { CategoriesManager } from "@/components/admin/CategoriesManager";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({
    orderBy: { order: "asc" },
    include: { _count: { select: { products: true } } },
  });
  return (
    <div>
      <header className="mb-5">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-content-muted">Structure</p>
        <h1 className="display mt-1 text-4xl sm:text-5xl">Categories.</h1>
      </header>
      <CategoriesManager initial={categories} />
    </div>
  );
}
