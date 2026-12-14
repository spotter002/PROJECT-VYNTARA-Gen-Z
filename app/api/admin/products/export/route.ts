import { prisma } from "@/lib/db";
import { guardAdmin } from "@/lib/admin-api";
import { productsToCsv } from "@/lib/csv";

export async function GET(request: Request) {
  const guard = await guardAdmin(request);
  if (guard.response) return guard.response;

  const products = await prisma.product.findMany({
    include: {
      category: { select: { name: true } },
      variants: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const csv = productsToCsv(products);

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="vyntara-products-${new Date()
        .toISOString()
        .slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
