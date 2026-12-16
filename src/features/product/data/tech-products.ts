import type {
  Brand,
  Category,
  Product,
  ProductImage,
  ProductVariant,
} from "@/db/schema/catalog";
import type { Review } from "@/db/schema/engagement";

export type SortOption = "featured" | "price-asc" | "price-desc";

export interface ProductReviewWithUser extends Review {
  user: { name: string };
}

export interface ProductWithDetails extends Product {
  category: Category;
  brand: Brand;
  images: ProductImage[];
  variants: ProductVariant[];
  reviews?: ProductReviewWithUser[];
}

export function formatVnd(amount: number): string {
  return `${new Intl.NumberFormat("vi-VN").format(amount)}₫`;
}

export function getPrimaryVariant(
  product: ProductWithDetails,
): ProductVariant | undefined {
  const activeVariants = product.variants.filter((variant) => variant.isActive);
  return (
    activeVariants.find((variant) => variant.stock > 0) ??
    activeVariants[0] ??
    product.variants[0]
  );
}

export function getPrimaryImage(product: ProductWithDetails): {
  url: string | undefined;
  alt: string;
} {
  const sorted = [...product.images].sort((a, b) => a.sortOrder - b.sortOrder);
  const first = sorted[0];
  const fallbackVariantImg = product.variants.find(
    (variant) => variant.imageUrl,
  )?.imageUrl;
  return {
    url: first?.url ?? fallbackVariantImg ?? undefined,
    alt: first?.alt ?? product.name,
  };
}

export function getProductBySlug(
  slug: string,
  products: ProductWithDetails[],
): ProductWithDetails | undefined {
  return products.find((product) => product.isActive && product.slug === slug);
}

export function getProductDisplay(product: ProductWithDetails) {
  const variant = getPrimaryVariant(product);
  const image = getPrimaryImage(product);
  const attributes = variant
    ? Object.values(variant.attributes).slice(0, 2).join(" · ")
    : "";

  return {
    href: `/products/${product.slug}`,
    variantId: variant?.id,
    title: product.name,
    categoryLabel: product.category.name,
    brandLabel: product.brand.name,
    image: image.url,
    imageAlt: image.alt,
    specLine: attributes || product.description,
    price: formatVnd(variant?.price ?? product.minPrice),
    inStock: Boolean(variant && variant.stock > 0),
  };
}
