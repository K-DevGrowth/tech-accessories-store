import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db/db";
import { user } from "@/db/schema/auth-schema";
import { reviews } from "@/db/schema/engagement";
import { orderItems, orders } from "@/db/schema/sales";
import type { AdminProductRow } from "./components/products-table";
import type { ProductWithDetails } from "./product-helpers";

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
    orderBy: { createdAt: "desc" },
    with: {
      category: true,
      brand: true,
      images: true,
      variants: true,
    },
  });
}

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

export async function getProductReviews(productId: number) {
  return db
    .select({
      id: reviews.id,
      userId: reviews.userId,
      productId: reviews.productId,
      orderId: reviews.orderId,
      rating: reviews.rating,
      comment: reviews.comment,
      isHidden: reviews.isHidden,
      createdAt: reviews.createdAt,
      user: { name: user.name },
    })
    .from(reviews)
    .innerJoin(user, eq(reviews.userId, user.id))
    .where(and(eq(reviews.productId, productId), eq(reviews.isHidden, false)))
    .orderBy(reviews.createdAt);
}

export async function getReviewableOrdersForProduct(
  productId: number,
  userId: string,
) {
  const completedOrders = await db
    .select({ id: orders.id, code: orders.code })
    .from(orders)
    .innerJoin(orderItems, eq(orderItems.orderId, orders.id))
    .where(
      and(
        eq(orders.userId, userId),
        eq(orders.status, "delivered"),
        eq(orderItems.productId, productId),
      ),
    )
    .groupBy(orders.id, orders.code);
  if (completedOrders.length === 0) return [];

  const existingReviews = await db
    .select({ orderId: reviews.orderId })
    .from(reviews)
    .where(
      and(
        eq(reviews.productId, productId),
        inArray(
          reviews.orderId,
          completedOrders.map((order) => order.id),
        ),
      ),
    );
  const reviewedOrderIds = new Set(
    existingReviews.map((review) => review.orderId),
  );
  return completedOrders.filter((order) => !reviewedOrderIds.has(order.id));
}
