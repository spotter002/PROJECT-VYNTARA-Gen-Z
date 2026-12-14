import Papa from "papaparse";

export type CsvProductRow = {
  name: string;
  slug: string;
  description: string;
  basePrice: string;
  compareAtPrice?: string;
  category: string;
  images: string;
  isCustomizable?: string;
  isFeatured?: string;
  stockStatus?: string;
  variants?: string;
};

export const PRODUCT_CSV_COLUMNS: (keyof CsvProductRow)[] = [
  "name",
  "slug",
  "description",
  "basePrice",
  "compareAtPrice",
  "category",
  "images",
  "isCustomizable",
  "isFeatured",
  "stockStatus",
  "variants",
];

export function productsToCsv(
  products: {
    name: string;
    slug: string;
    description: string;
    basePrice: number;
    compareAtPrice: number | null;
    category: { name: string };
    images: string[];
    isCustomizable: boolean;
    isFeatured: boolean;
    stockStatus: string;
    variants: { size: string | null; color: string | null; sku: string; price: number | null; stock: number }[];
  }[]
) {
  return Papa.unparse(
    products.map((p) => ({
      name: p.name,
      slug: p.slug,
      description: p.description,
      basePrice: p.basePrice,
      compareAtPrice: p.compareAtPrice ?? "",
      category: p.category.name,
      images: p.images.join("|"),
      isCustomizable: p.isCustomizable,
      isFeatured: p.isFeatured,
      stockStatus: p.stockStatus,
      variants: p.variants
        .map((v) => `${v.size ?? ""}/${v.color ?? ""}/${v.sku}/${v.price ?? ""}/${v.stock}`)
        .join("|"),
    })),
    { columns: PRODUCT_CSV_COLUMNS as string[] }
  );
}

export function parseProductsCsv(csv: string): CsvProductRow[] {
  const result = Papa.parse<CsvProductRow>(csv.trim(), {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim(),
  });
  if (result.errors.length) {
    throw new Error(result.errors[0]?.message || "Invalid CSV");
  }
  return result.data;
}
