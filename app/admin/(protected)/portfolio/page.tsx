import { prisma } from "@/lib/db";
import { PortfolioManager } from "@/components/admin/PortfolioManager";

export const dynamic = "force-dynamic";

export default async function AdminPortfolioPage() {
  const items = await prisma.portfolioItem.findMany({ orderBy: { order: "asc" } });
  return (
    <div>
      <header className="mb-5">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-content-muted">Showcase</p>
        <h1 className="display mt-1 text-4xl sm:text-5xl">Portfolio.</h1>
      </header>
      <PortfolioManager initial={items} />
    </div>
  );
}
