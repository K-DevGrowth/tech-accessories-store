"use client";

import { useState } from "react";
import Link from "next/link";
import { ORDER_STATUS_LABEL, canTransition } from "@/db/schema/rules";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/admin/shared/page-header";
import { formatVnd } from "@/features/product/data/tech-products";
import { markCodOrderPaid, updateAdminOrderStatus } from "../order-actions";
import type { OrderRecord, OrderStatus } from "../order-types";
import { ORDER_STATUS_BADGE, formatOrderDate } from "../order-helpers";

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  pending: "confirmed",
  confirmed: "shipping",
  shipping: "delivered",
};

export function AdminOrderDetail({ initialOrder }: { initialOrder: OrderRecord }) {
  const [order, setOrder] = useState(initialOrder);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const nextStatus = NEXT_STATUS[order.status];
  const canCancel = canTransition(order.status, "cancelled", "admin");

  async function changeStatus(status: OrderStatus) {
    setPending(true);
    setError(null);
    const result = await updateAdminOrderStatus(order.code, status);
    setPending(false);
    if (!result.success) {
      setError(result.error);
      return;
    }
    setOrder((current) => ({
      ...current,
      status: result.data.status,
      events: [...current.events, result.data.event],
    }));
  }

  async function markPaid() {
    setPending(true);
    setError(null);
    const result = await markCodOrderPaid(order.code);
    setPending(false);
    if (!result.success) {
      setError(result.error);
      return;
    }
    setOrder((current) => ({ ...current, paymentStatus: "paid" }));
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title={`Đơn hàng ${order.code}`}
        description={`Đặt lúc ${formatOrderDate(order.createdAt)}`}
        action={
          <Link href="/admin/orders">
            <Button variant="outline">Quay lại</Button>
          </Link>
        }
      />
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-4">
        <div className="flex items-center gap-3">
          <Badge variant={ORDER_STATUS_BADGE[order.status]}>
            {ORDER_STATUS_LABEL[order.status]}
          </Badge>
          <span className="text-sm text-gray-600">
            COD · {order.paymentStatus === "paid" ? "Đã thanh toán" : "Chưa thanh toán"}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {nextStatus && (
            <Button disabled={pending} onClick={() => void changeStatus(nextStatus)}>
              Chuyển: {ORDER_STATUS_LABEL[nextStatus]}
            </Button>
          )}
          {canCancel && (
            <Button
              variant="destructive"
              disabled={pending}
              onClick={() => void changeStatus("cancelled")}
            >
              Hủy đơn
            </Button>
          )}
          {order.status === "delivered" &&
            order.paymentStatus === "unpaid" &&
            order.paymentMethod === "cod" && (
            <Button variant="outline" disabled={pending} onClick={() => void markPaid()}>
              Đánh dấu đã thu tiền
            </Button>
            )}
        </div>
      </section>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          <h2 className="border-b border-gray-200 px-4 py-3 font-semibold">Sản phẩm</h2>
          <div className="divide-y divide-gray-100">
            {order.items.map((item) => (
              <div key={item.variantId} className="flex justify-between gap-4 px-4 py-3">
                <div>
                  <p className="font-medium">{item.productName}</p>
                  <p className="text-sm text-gray-500">{item.variantLabel} · {item.sku} × {item.quantity}</p>
                </div>
                <p className="shrink-0 font-medium">{formatVnd(item.unitPrice * item.quantity)}</p>
              </div>
            ))}
          </div>
          <div className="space-y-1 border-t border-gray-200 p-4 text-sm">
            <p className="flex justify-between"><span>Tạm tính</span><span>{formatVnd(order.subtotal)}</span></p>
            <p className="flex justify-between"><span>Phí vận chuyển</span><span>{formatVnd(order.shippingFee)}</span></p>
            <p className="flex justify-between pt-2 text-base font-bold"><span>Tổng cộng</span><span>{formatVnd(order.total)}</span></p>
          </div>
        </section>
        <aside className="space-y-4 rounded-xl border border-gray-200 bg-white p-4">
          <div>
            <h2 className="font-semibold">Thông tin nhận hàng</h2>
            <p className="mt-2 text-sm">{order.recipientName}</p>
            <p className="text-sm text-gray-600">{order.phone}</p>
            <p className="text-sm text-gray-600">{order.addressLine}, {order.province}</p>
            {order.note && <p className="mt-2 text-sm text-gray-500">Ghi chú: {order.note}</p>}
          </div>
          <div className="border-t border-gray-200 pt-4">
            <h2 className="font-semibold">Lịch sử trạng thái</h2>
            <ol className="mt-3 space-y-3">
              {[...order.events].reverse().map((event, index) => (
                <li key={`${event.createdAt}-${index}`} className="text-sm">
                  <p className="font-medium">{ORDER_STATUS_LABEL[event.toStatus]}</p>
                  <p className="text-xs text-gray-500">{formatOrderDate(event.createdAt)}</p>
                  {event.note && <p className="text-xs text-gray-600">{event.note}</p>}
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>
    </div>
  );
}
