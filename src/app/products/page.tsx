import { Suspense } from "react";
import { getCategories } from "@/features/category/category-queries";
import ProductPage from "@/features/product/components/product-listing";

export default function ProductsRoutePage() {
  return (
    <Suspense>
      <ProductsContent />
    </Suspense>
  );
}

async function ProductsContent() {
  const categories = await getCategories();

  return <ProductPage categories={categories} />;
}
