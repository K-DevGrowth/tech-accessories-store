"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CircleCheck,
  PackageCheck,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { ORDER_STATUS_LABEL, canTransition } from "@/db/schema/rules";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/admin/shared/page-header";
import { formatVnd } from "@/features/product/product-helpers";
import {
  markCodOrderPaid,
  markOnlineOrderPaid,
  updateAdminOrderStatus,
} from "../order-actions";
import type { OrderRecord, OrderStatus } from "../order-types";
import { ORDER_STATUS_BADGE, formatOrderDate } from "../order-helpers";

const NEXT_ACTION: Partial<
  Record<
    OrderStatus,
    {
      status: OrderStatus;
      label: string;
      description: string;
      icon: LucideIcon;
    }
  >
> = {
  pending: {
    status: "confirmed",
    label: "Xác nhận đơn hàng",
    description: "Xác nhận thông tin để bắt đầu xử lý đơn.",
    icon: CircleCheck,
  },
  confirmed: {
    status: "shipping",
    label: "Bắt đầu giao hàng",
    description: "Đơn đã được bàn giao cho đơn vị vận chuyển.",
    icon: Truck,
  },
  shipping: {
    status: "delivered",
    label: "Xác nhận đã giao",
    description: "Chỉ xác nhận sau khi khách đã nhận được hàng.",
    icon: PackageCheck,
  },
};

export function AdminOrderDetail({
  initialOrder,
}: {
  initialOrder: OrderRecord;
}) {
  const [order, setOrder] = useState(initialOrder);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const nextAction = NEXT_ACTION[order.status];
  const canCancel =
    order.paymentStatus !== "paid" &&
    canTransition(order.status, "cancelled", "admin");
  const canMarkPaid =
    order.paymentStatus === "unpaid" &&
    (order.paymentMethod === "online"
      ? order.status !== "cancelled"
      : order.status === "delivered");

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
      paymentStatus: result.data.paymentStatus,
      events: [...current.events, result.data.event],
    }));
  }

  async function markPaid() {
    setPending(true);
    setError(null);
    const result =
      order.paymentMethod === "online"
        ? await markOnlineOrderPaid(order.code)
        : await markCodOrderPaid(order.code);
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
      <section className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-500">
              Trạng thái đơn hàng
            </p>
            <Badge variant={ORDER_STATUS_BADGE[order.status]}>
              {ORDER_STATUS_LABEL[order.status]}
            </Badge>
          </div>
          <span className="text-sm text-gray-600">
            {order.paymentMethod === "online" ? "Chuyển khoản QR" : "COD"} ·{" "}
            {order.paymentStatus === "paid"
              ? "Đã thanh toán"
              : "Chưa thanh toán"}
          </span>
        </div>

        {nextAction ? (
          <div className="flex flex-col gap-4 rounded-xl bg-gray-50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand-primary shadow-sm">
                <nextAction.icon className="size-5" />
              </span>
              <div>
                <h2 className="font-semibold text-gray-900">
                  {nextAction.label}
                </h2>
                <p className="mt-1 text-sm text-gray-600">
                  {nextAction.description}
                </p>
              </div>
            </div>
            <Button
              variant="primary"
              disabled={pending}
              size="lg"
              onClick={() => void changeStatus(nextAction.status)}
              className="w-full sm:w-auto"
            >
              {nextAction.label}
              <ArrowRight className="size-4" />
            </Button>
          </div>
        ) : (
          <p className="rounded-xl bg-gray-50 px-4 py-3 text-sm text-gray-600">
            {order.status === "delivered"
              ? "Đơn hàng đã hoàn tất."
              : "Đơn hàng đã bị hủy."}
          </p>
        )}

        {(canMarkPaid || canCancel) && (
          <div className="flex flex-wrap gap-2 border-t border-gray-100 pt-4">
            {canMarkPaid && (
              <Button
                variant="outline"
                disabled={pending}
                onClick={() => void markPaid()}
                className="border-emerald-200 text-emerald-800 hover:bg-emerald-50 hover:text-emerald-900"
              >
                {order.paymentMethod === "online"
                  ? "Xác nhận đã nhận chuyển khoản"
                  : "Đánh dấu đã thu tiền"}
              </Button>
            )}
            {canCancel && (
              <Button
                variant="outline"
                disabled={pending}
                onClick={() => void changeStatus("cancelled")}
                className="border-rose-200 text-rose-700 hover:bg-rose-50 hover:text-rose-800"
              >
                Hủy đơn
              </Button>
            )}
          </div>
        )}
      </section>
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          <h2 className="border-b border-gray-200 px-4 py-3 font-semibold">
            Sản phẩm
          </h2>
          <div className="divide-y divide-gray-100">
            {order.items.map((item) => (
              <div
                key={item.variantId}
                className="flex justify-between gap-4 px-4 py-3"
              >
                <div>
                  <p className="font-medium">{item.productName}</p>
                  <p className="text-sm text-gray-500">
                    {item.variantLabel} · {item.sku} × {item.quantity}
                  </p>
                </div>
                <p className="shrink-0 font-medium">
                  {formatVnd(item.unitPrice * item.quantity)}
                </p>
              </div>
            ))}
          </div>
          <div className="space-y-1 border-t border-gray-200 p-4 text-sm">
            <p className="flex justify-between">
              <span>Tạm tính</span>
              <span>{formatVnd(order.subtotal)}</span>
            </p>
            <p className="flex justify-between">
              <span>Phí vận chuyển</span>
              <span>{formatVnd(order.shippingFee)}</span>
            </p>
            <p className="flex justify-between pt-2 text-base font-bold">
              <span>Tổng cộng</span>
              <span>{formatVnd(order.total)}</span>
            </p>
          </div>
        </section>
        <aside className="space-y-4 rounded-xl border border-gray-200 bg-white p-4">
          <div>
            <h2 className="font-semibold">Thông tin nhận hàng</h2>
            <p className="mt-2 text-sm">{order.recipientName}</p>
            <p className="text-sm text-gray-600">{order.phone}</p>
            <p className="text-sm text-gray-600">
              {order.addressLine}, {order.province}
            </p>
            {order.note && (
              <p className="mt-2 text-sm text-gray-500">
                Ghi chú: {order.note}
              </p>
            )}
          </div>
          <div className="border-t border-gray-200 pt-4">
            <h2 className="font-semibold">Lịch sử trạng thái</h2>
            <ol className="mt-3 space-y-3">
              {[...order.events].reverse().map((event, index) => (
                <li key={`${event.createdAt}-${index}`} className="text-sm">
                  <p className="font-medium">
                    {ORDER_STATUS_LABEL[event.toStatus]}
                  </p>
                  <p className="text-xs text-gray-500">
                    {formatOrderDate(event.createdAt)}
                  </p>
                  {event.note && (
                    <p className="text-xs text-gray-600">{event.note}</p>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>
    </div>
  );
}
