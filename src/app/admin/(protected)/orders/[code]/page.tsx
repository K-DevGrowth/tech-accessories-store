import { Suspense } from "react";
import { notFound } from "next/navigation";
import { AdminOrderDetail } from "@/features/order/components/admin-order-detail";
import { getAdminOrderByCode } from "@/features/order/order-queries";

export default function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-64 bg-white" />}>
      <AdminOrderContent params={params} />
    </Suspense>
  );
}

async function AdminOrderContent({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const order = await getAdminOrderByCode(decodeURIComponent(code));
  if (!order) notFound();
  return <AdminOrderDetail initialOrder={order} />;
}
