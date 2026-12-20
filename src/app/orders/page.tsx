import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { getUserOrders } from "@/features/order/order-queries";
import OrdersPageView from "@/features/order/components/orders-page-view";

export default function OrdersPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface-canvas" />}>
      <OrdersContent />
    </Suspense>
  );
}

async function OrdersContent() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/auth");

  const orders = await getUserOrders(session.user.id);
  return <OrdersPageView initialOrders={orders} />;
}
