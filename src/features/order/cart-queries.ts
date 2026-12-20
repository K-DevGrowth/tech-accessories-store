import { db } from "@/db/db";
import type { ProductWithDetails } from "@/features/product/data/tech-products";

export async function getCartCatalog(): Promise<ProductWithDetails[]> {
  return db.query.products.findMany({
    orderBy: { createdAt: "desc" },
    with: {
      category: true,
      brand: true,
      images: true,
      variants: true,
    },
  });
}
