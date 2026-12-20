import { Suspense } from "react";
import HomePageView from "@/features/product/components/home-page-view";
import { getProductCatalog } from "@/features/product/product-queries";
import { getCategories } from "@/features/category/category-queries";

export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface-canvas" />}>
      <HomeContent />
    </Suspense>
  );
}

async function HomeContent() {
  const [categories, products] = await Promise.all([
    getCategories(),
    getProductCatalog(),
  ]);

  return <HomePageView categories={categories} products={products} />;
}
