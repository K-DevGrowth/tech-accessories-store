import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import OrderDetailView from "@/features/order/components/order-detail-view";
import { getUserOrderByCode } from "@/features/order/order-queries";
import { auth } from "@/lib/auth/auth";

export default function OrderDetailPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface-canvas" />}>
      <OrderDetailContent params={params} />
    </Suspense>
  );
}

async function OrderDetailContent({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/auth");

  const order = await getUserOrderByCode(
    session.user.id,
    decodeURIComponent(code),
  );
  return <OrderDetailView code={decodeURIComponent(code)} initialOrder={order} />;
}
