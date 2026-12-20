import { Suspense } from "react";
import { getCategories } from "@/features/category/category-queries";
import ProductPage from "@/features/product/components/product-listing";
import { getProductCatalog } from "@/features/product/product-queries";

export default function ProductsRoutePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface-canvas" />}>
      <ProductsContent />
    </Suspense>
  );
}

async function ProductsContent() {
  const [categories, products] = await Promise.all([
    getCategories(),
    getProductCatalog(),
  ]);

  return <ProductPage categories={categories} products={products} />;
}
