import { Suspense } from "react";
import { notFound } from "next/navigation";
import ProductDetailView from "@/features/product/components/product-detail-view";
import { getProductBySlug } from "@/features/product/data/tech-products";
import { getProductCatalog } from "@/features/product/product-queries";
import {
  getProductReviews,
  getReviewableOrdersForProduct,
} from "@/features/product/product-queries";
import { auth } from "@/lib/auth/auth";
import { headers } from "next/headers";

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface-canvas" />}>
      <ProductDetailContent params={params} />
    </Suspense>
  );
}

async function ProductDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const products = await getProductCatalog();
  const product = getProductBySlug(slug, products);

  if (!product) {
    notFound();
  }

  const [reviews, session] = await Promise.all([
    getProductReviews(product.id),
    auth.api.getSession({ headers: await headers() }),
  ]);
  const reviewableOrders = session
    ? await getReviewableOrdersForProduct(product.id, session.user.id)
    : [];

  return (
    <ProductDetailView
      product={{ ...product, reviews }}
      catalog={products}
      reviewableOrders={reviewableOrders}
    />
  );
}
