import { Suspense } from "react";
import CartPageView from "@/features/product/components/cart-page-view";
import { getCartCatalog } from "@/features/order/cart-queries";

export default function CartPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface-canvas" />}>
      <CartContent />
    </Suspense>
  );
}

async function CartContent() {
  const catalog = await getCartCatalog();
  return <CartPageView catalog={catalog} />;
}
