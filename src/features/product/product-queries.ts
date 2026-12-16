import { db } from "@/db/db";
import type { AdminProductRow } from "./components/products-table";
import type { ProductWithDetails } from "./data/tech-products";

export async function getAdminProducts(): Promise<AdminProductRow[]> {
  const products = await db.query.products.findMany({
    with: { category: true, brand: true, variants: true },
  });

  return products.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    skus: p.variants.map((v) => v.sku),
    categorySlug: p.category.slug,
    categoryName: p.category.name,
    brandName: p.brand.name,
    minPrice: p.minPrice,
    totalStock: p.variants.reduce((sum, v) => sum + v.stock, 0),
    isActive: p.isActive,
  }));
}

export async function getProductCatalog(): Promise<ProductWithDetails[]> {
  return db.query.products.findMany({
    where: { isActive: true },
    with: {
      category: true,
      brand: true,
      images: true,
      variants: true,
    },
  });
}
