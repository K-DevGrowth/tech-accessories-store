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

export function getVariantLabel(
  variant: Pick<ProductVariant, "attributes" | "sku">,
): string {
  return (
    Object.values(variant.attributes).filter(Boolean).join(" · ") ||
    variant.sku
  );
}

export function filterAndSortProducts(
  products: ProductWithDetails[],
  categorySlug: string,
  sortBy: SortOption,
  categories: Category[] = [],
): ProductWithDetails[] {
  const selectedCategory = categories.find(
    (category) => category.slug === categorySlug,
  );

  const filtered = products.filter((product) => {
    if (!product.isActive) return false;
    if (categorySlug === "all") return true;
    if (product.category.slug === categorySlug) return true;
    return selectedCategory
      ? product.categoryId === selectedCategory.id
      : false;
  });

  if (sortBy === "price-asc") {
    return [...filtered].sort((a, b) => a.minPrice - b.minPrice);
  }
  if (sortBy === "price-desc") {
    return [...filtered].sort((a, b) => b.minPrice - a.minPrice);
  }
  return filtered;
}

export function getVisibleReviewStats(reviews: ProductReviewWithUser[] = []) {
  const visibleReviews = reviews.filter((review) => !review.isHidden);
  if (visibleReviews.length === 0) {
    return { visibleReviews, averageRating: null };
  }

  const ratingTotal = visibleReviews.reduce(
    (total, review) => total + review.rating,
    0,
  );
  return {
    visibleReviews,
    averageRating: (ratingTotal / visibleReviews.length).toFixed(1),
  };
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
  const attributes = variant ? getVariantLabel(variant) : "";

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
