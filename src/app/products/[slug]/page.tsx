import { Suspense } from "react";
import { notFound } from "next/navigation";
import ProductDetailView from "@/features/product/components/product-detail-view";
import {
  TECH_PRODUCTS,
  getProductBySlug,
} from "@/features/product/data/tech-products";

export function generateStaticParams() {
  return TECH_PRODUCTS.map((product) => ({ slug: product.slug }));
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense>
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
  const product = getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  return <ProductDetailView product={product} />;
}
