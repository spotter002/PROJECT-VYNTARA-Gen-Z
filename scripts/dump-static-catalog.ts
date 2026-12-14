/**
 * Bakes the shop catalog into a JSON file so the storefront can render on a
 * runtime that cannot reach Postgres (the deployed Worker). Re-run after seeding.
 */
import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const envFile = path.join(process.cwd(), ".env");
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, "utf8").split("\n")) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!match) continue;
    const value = match[2].replace(/^["']|["']$/g, "");
    if (!process.env[match[1]]) process.env[match[1]] = value;
  }
}

const prisma = new PrismaClient();

async function main() {
  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      where: { isActive: true, isArchived: false },
      orderBy: { createdAt: "desc" },
      include: { category: true, variants: { orderBy: { stock: "desc" } } },
    }),
    prisma.category.findMany({ orderBy: { order: "asc" } }),
  ]);

  const out = path.join(process.cwd(), "prisma/catalog-static.json");
  fs.writeFileSync(out, JSON.stringify({ products, categories }));
  console.log(`wrote ${products.length} products and ${categories.length} categories to ${out}`);
  await prisma.$disconnect();
}

main().catch(async (error) => {
  console.error(error);
  await prisma.$disconnect();
  process.exit(1);
});
