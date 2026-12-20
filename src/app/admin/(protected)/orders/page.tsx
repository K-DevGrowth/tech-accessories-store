import { Suspense } from "react";
import PageHeader from "@/components/admin/shared/page-header";
import { getAdminOrders } from "@/features/order/order-queries";
import { AdminOrdersTable } from "@/features/order/components/admin-orders-table";

export default function AdminOrdersPage() {
  return (
    <Suspense fallback={<div className="min-h-64 bg-white" />}>
      <AdminOrdersContent />
    </Suspense>
  );
}

async function AdminOrdersContent() {
  const orders = await getAdminOrders();

  return (
    <>
      <PageHeader
        title="Đơn hàng"
        description="Theo dõi 200 đơn hàng mới nhất."
      />
      <AdminOrdersTable orders={orders} />
    </>
  );
}
