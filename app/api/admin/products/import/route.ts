import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { guardAdmin, jsonError } from "@/lib/admin-api";
import { audit } from "@/lib/audit";
import { getClientIp } from "@/lib/security";
import { parseProductsCsv } from "@/lib/csv";
import { productSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const guard = await guardAdmin(request, ["ADMIN"]);
  if (guard.response) return guard.response;

  let body: { csv?: string };
  try {
    body = (await request.json()) as { csv?: string };
  } catch {
    return jsonError("Invalid JSON");
  }
  if (!body.csv || body.csv.length > 1_000_000) {
    return jsonError("CSV is missing or too large");
  }

  let rows;
  try {
    rows = parseProductsCsv(body.csv);
  } catch (error) {
    return jsonError((error as Error).message);
  }

  const categories = await prisma.category.findMany();
  const created: string[] = [];
  const skipped: { row: string; reason: string }[] = [];

  for (const [index, row] of rows.entries()) {
    const category =
      categories.find((candidate) => candidate.name.toLowerCase() === row.category?.toLowerCase()) ??
      categories.find(
        (candidate) =>
          candidate.slug.toLowerCase() === row.category?.toLowerCase().replace(/\s+/g, "-")
      );
    if (!category) {
      skipped.push({ row: row.name || `#${index + 1}`, reason: "Unknown category" });
      continue;
    }

    const variants = (row.variants || "")
      .split("|")
      .map((entry) => entry.split("/"))
      .filter((parts) => parts.length >= 5)
      .map(([size, color, sku, price, stock], variantIndex) => ({
        size: size || null,
        color: color || null,
        sku: sku || `${row.slug}-${variantIndex + 1}`,
        price: price ? Number(price) : null,
        stock: Number(stock) || 0,
      }));

    const parsed = productSchema.safeParse({
      name: row.name,
      slug: row.slug,
      description: row.description,
      basePrice: Number(row.basePrice),
      compareAtPrice: row.compareAtPrice ? Number(row.compareAtPrice) : null,
      categoryId: category.id,
      images: (row.images || "").split("|").map((value) => value.trim()).filter(Boolean),
      isCustomizable: ["true", "1", "yes"].includes((row.isCustomizable || "").toLowerCase()),
      isFeatured: ["true", "1", "yes"].includes((row.isFeatured || "").toLowerCase()),
      isActive: true,
      stockStatus: row.stockStatus || "IN_STOCK",
      variants,
    });

    if (!parsed.success) {
      skipped.push({ row: row.name || `#${index + 1}`, reason: parsed.error.issues[0]?.message ?? "Invalid" });
      continue;
    }

    const exists = await prisma.product.findUnique({ where: { slug: parsed.data.slug } });
    if (exists) {
      skipped.push({ row: parsed.data.name, reason: "Slug already exists" });
      continue;
    }

    await prisma.product.create({
      data: {
        ...parsed.data,
        compareAtPrice: parsed.data.compareAtPrice ?? null,
        altText: parsed.data.altText,
        variants: { create: parsed.data.variants },
      },
    });
    created.push(parsed.data.name);
  }

  await audit({
    userId: guard.session.userId,
    action: "product.import",
    entity: "Product",
    meta: { created: created.length, skipped: skipped.length },
    ip: getClientIp(request),
  });

  return NextResponse.json({ created: created.length, skipped });
}
