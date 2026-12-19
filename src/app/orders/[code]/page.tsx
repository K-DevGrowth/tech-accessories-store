import { Suspense } from "react";
import OrderDetailView from "@/features/order/components/order-detail-view";

export default function OrderDetailPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  return (
    <Suspense fallback={null}>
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

  return <OrderDetailView code={decodeURIComponent(code)} />;
}
