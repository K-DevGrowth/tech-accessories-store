import { Suspense } from "react";
import { notFound } from "next/navigation";
import ProductDetailView from "@/features/product/components/product-detail-view";
import { getProductBySlug } from "@/features/product/data/tech-products";
import { getProductCatalog } from "@/features/product/product-queries";

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={null}>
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

  return <ProductDetailView product={product} catalog={products} />;
}
