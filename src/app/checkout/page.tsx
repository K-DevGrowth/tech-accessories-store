import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import CheckoutPageView from "@/features/order/components/checkout-page-view";
import { getCartCatalog } from "@/features/order/cart-queries";
import { auth } from "@/lib/auth/auth";

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface-canvas" />}>
      <CheckoutContent />
    </Suspense>
  );
}

async function CheckoutContent() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    redirect("/auth?redirectTo=%2Fcheckout");
  }

  const catalog = await getCartCatalog();
  return <CheckoutPageView catalog={catalog} />;
}
