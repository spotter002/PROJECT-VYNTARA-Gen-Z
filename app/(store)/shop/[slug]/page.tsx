import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { ProductExperience } from "@/components/shop/ProductExperience";
import { ProductViewTracker } from "@/components/shop/ProductViewTracker";
import { ProductCard } from "@/components/shop/ProductCard";
import { getProductBySlug, getRelatedProducts } from "@/lib/products";
import { prisma } from "@/lib/db";
import { absoluteUrl } from "@/lib/utils";

export const revalidate = 60;

type Params = { slug: string };

// Product pages render on demand from the baked catalog: prerendering all 332
// of them pushes the deployed Worker past its bundle budget.
export const dynamicParams = true;

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug).catch(() => null);
  if (!product) return { title: "Product not found" };

  const title = product.name;
  const description = product.description.slice(0, 160);
  return {
    title,
    description,
    alternates: { canonical: `/shop/${product.slug}` },
    openGraph: {
      title,
      description,
      type: "website",
      url: absoluteUrl(`/shop/${product.slug}`),
      images: [{ url: product.images[0], width: 1200, height: 1500, alt: product.altText || product.name }],
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug).catch(() => null);
  if (!product) notFound();

  const related = await getRelatedProducts(product.id, product.categoryId, 4).catch(() => []);
  const inStock = product.variants.some((variant) => variant.stock > 0);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images.map((image) => absoluteUrl(image)),
    sku: product.variants[0]?.sku ?? product.slug,
    brand: { "@type": "Brand", name: "Vyntara" },
    category: product.category.name,
    offers: {
      "@type": "Offer",
      url: absoluteUrl(`/shop/${product.slug}`),
      priceCurrency: "KES",
      price: product.basePrice,
      availability: inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      seller: { "@type": "Organization", name: "Vyntara" },
    },
  };

  return (
    <div className="container-x pb-24">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 py-5 font-mono text-[10px] uppercase tracking-wider text-content-muted">
        <Link href="/" className="hover:text-lime">Home</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/shop" className="hover:text-lime">Shop</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href={`/shop?category=${product.category.slug}`} className="hover:text-lime">
          {product.category.name}
        </Link>
        <ChevronRight className="h-3 w-3" />
        <span className="truncate text-content">{product.name}</span>
      </nav>

      <ProductViewTracker name={product.name} />
      <ProductExperience
        product={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          description: product.description,
          basePrice: product.basePrice,
          compareAtPrice: product.compareAtPrice,
          images: product.images,
          altText: product.altText,
          isCustomizable: product.isCustomizable,
          isFeatured: product.isFeatured,
          stockStatus: product.stockStatus,
          category: { name: product.category.name, slug: product.category.slug },
          variants: product.variants.map((variant) => ({
            id: variant.id,
            size: variant.size,
            color: variant.color,
            price: variant.price,
            stock: variant.stock,
          })),
        }}
      />

      {related.length > 0 && (
        <section className="mt-20" aria-labelledby="related-heading">
          <h2 id="related-heading" className="display mb-6 text-3xl sm:text-4xl">
            More loud.
          </h2>
          <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-4">
            {related.map((item, index) => (
              <ProductCard
                key={item.id}
                product={{ ...item, category: { name: item.category.name, slug: item.category.slug } }}
                index={index}
              />
            ))}
          </div>
        </section>
      )}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </div>
  );
}
