export type ShopVariant = {
  id: string;
  size: string | null;
  color: string | null;
  price: number | null;
  stock: number;
};

export type ShopProduct = {
  id: string;
  name: string;
  slug: string;
  description?: string;
  basePrice: number;
  compareAtPrice: number | null;
  images: string[];
  altText?: string | null;
  isFeatured?: boolean;
  isCustomizable?: boolean;
  stockStatus?: string;
  category: { name: string; slug: string };
  variants: ShopVariant[];
};

export type PortfolioCard = {
  id: string;
  title: string;
  image: string;
  category: string;
  description: string | null;
};

export type TestimonialCard = {
  id: string;
  name: string;
  image: string;
  text: string;
  rating: number;
};
