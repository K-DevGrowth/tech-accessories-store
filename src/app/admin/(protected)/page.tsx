import { Suspense } from "react";
import { eq, sql } from "drizzle-orm";
import Link from "next/link";
import PageHeader from "@/components/admin/shared/page-header";
import { db } from "@/db/db";
import { orders } from "@/db/schema/sales";
import { productVariants, products } from "@/db/schema/catalog";
import { ORDER_STATUS_LABEL } from "@/db/schema/rules";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatVnd } from "@/features/product/product-helpers";
import {
  ORDER_STATUS_BADGE,
  formatOrderDate,
} from "@/features/order/order-helpers";

export default function AdminPage() {
  return (
    <Suspense fallback={<div className="min-h-64 bg-white" />}>
      <AdminOverview />
    </Suspense>
  );
}

async function AdminOverview() {
  const [summary] = await db
    .select({
      orderCount: sql<number>`count(*)::int`,
      pendingCount: sql<number>`count(*) filter (where ${orders.status} = 'pending')::int`,
      paidRevenue: sql<number>`coalesce(sum(${orders.total}) filter (where ${orders.paymentStatus} = 'paid'), 0)::int`,
    })
    .from(orders);

  const lowStock = await db
    .select({
      id: productVariants.id,
      productName: products.name,
      sku: productVariants.sku,
      stock: productVariants.stock,
    })
    .from(productVariants)
    .innerJoin(products, eq(productVariants.productId, products.id))
    .where(
      sql`${products.isActive} = true and ${productVariants.isActive} = true and ${productVariants.stock} <= 5`,
    )
    .orderBy(productVariants.stock)
    .limit(10);

  const recentOrders = await db
    .select({
      id: orders.id,
      code: orders.code,
      recipientName: orders.recipientName,
      status: orders.status,
      total: orders.total,
      createdAt: orders.createdAt,
    })
    .from(orders)
    .orderBy(sql`${orders.createdAt} desc`)
    .limit(8);

  const cards = [
    { label: "Tổng đơn hàng", value: String(summary.orderCount) },
    { label: "Chờ xác nhận", value: String(summary.pendingCount) },
    { label: "Doanh thu đã thu", value: formatVnd(summary.paidRevenue) },
  ];

  return (
    <>
      <PageHeader
        title="Tổng quan"
        description="Theo dõi đơn hàng, doanh thu đã thu và tồn kho."
      />
      <div className="grid gap-4 py-5 sm:grid-cols-3">
        {cards.map((card) => (
          <section
            key={card.label}
            className="rounded-xl border border-gray-200 bg-white p-5"
          >
            <p className="text-sm text-gray-500">{card.label}</p>
            <p className="mt-2 text-2xl font-bold text-gray-950">
              {card.value}
            </p>
          </section>
        ))}
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
            <h2 className="font-semibold">Đơn hàng mới nhất</h2>
            <Link href="/admin/orders">
              <Button variant="outline" size="sm">
                Tất cả đơn
              </Button>
            </Link>
          </div>
          <div className="divide-y divide-gray-100">
            {recentOrders.length === 0 ? (
              <p className="p-5 text-sm text-gray-500">Chưa có đơn hàng.</p>
            ) : (
              recentOrders.map((order) => (
                <Link
                  key={order.id}
                  href={`/admin/orders/${encodeURIComponent(order.code)}`}
                  className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-gray-50"
                >
                  <div>
                    <p className="font-mono text-sm font-semibold">
                      {order.code}
                    </p>
                    <p className="text-xs text-gray-500">
                      {order.recipientName} ·{" "}
                      {formatOrderDate(order.createdAt.toISOString())}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge variant={ORDER_STATUS_BADGE[order.status]}>
                      {ORDER_STATUS_LABEL[order.status]}
                    </Badge>
                    <p className="mt-1 text-sm font-medium">
                      {formatVnd(order.total)}
                    </p>
                  </div>
                </Link>
              ))
            )}
          </div>
        </section>
        <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          <div className="border-b border-gray-200 px-4 py-3">
            <h2 className="font-semibold">Cảnh báo tồn kho thấp</h2>
          </div>
          <div className="divide-y divide-gray-100">
            {lowStock.length === 0 ? (
              <p className="p-5 text-sm text-gray-500">
                Không có sản phẩm nào sắp hết hàng.
              </p>
            ) : (
              lowStock.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-medium">{item.productName}</p>
                    <p className="font-mono text-xs text-gray-500">
                      {item.sku}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-amber-700">
                    {item.stock} còn
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </>
  );
}
