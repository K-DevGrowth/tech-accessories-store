"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  MapPin,
  Package,
  XCircle,
} from "lucide-react";
import { ORDER_STATUS_LABEL, canTransition } from "@/db/schema/rules";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { StorefrontShell } from "@/components/ui/storefront-shell";
import { CartDrawer } from "@/features/cart/components/cart-drawer";
import { useCart } from "@/features/cart/hooks/use-cart";
import { formatVnd } from "@/features/product/data/tech-products";
import { OnlinePaymentQr } from "./online-payment-qr";
import { cancelCustomerOrder } from "../order-actions";
import type { OrderRecord, OrderStatus } from "../order-types";
import {
  ORDER_STATUS_BADGE,
  formatDeliveryEstimate,
  formatOrderDate,
  getDeliveryEstimate,
} from "../order-helpers";

interface OrderDetailViewProps {
  code: string;
  initialOrder: OrderRecord | null;
}

const PROGRESS_STEPS: OrderStatus[] = [
  "pending",
  "confirmed",
  "shipping",
  "delivered",
];

export default function OrderDetailView({
  code,
  initialOrder,
}: OrderDetailViewProps) {
  const cart = useCart();
  const [order, setOrder] = useState(initialOrder);
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const [canceling, setCanceling] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const canCancel = order
    ? order.paymentStatus !== "paid" &&
      canTransition(order.status, "cancelled", "customer")
    : false;

  const currentStepIndex = order ? PROGRESS_STEPS.indexOf(order.status) : -1;
  const deliveryEstimate =
    order && order.status !== "cancelled"
      ? getDeliveryEstimate(order.events)
      : null;

  return (
    <StorefrontShell
      activePage="orders"
      cartCount={cart.totalCount}
      onOpenCart={() => cart.setCartOpen(true)}
    >
      <CartDrawer
        open={cart.cartOpen}
        onOpenChange={cart.setCartOpen}
        items={cart.items}
        totalCount={cart.totalCount}
        subtotal={cart.subtotal}
        onUpdateQuantity={cart.updateQuantity}
        onRemoveItem={cart.removeVariant}
      />

      <main className="flex-1 py-5 sm:py-7">
        <Container>
          <Breadcrumb className="mb-4">
            <BreadcrumbList className="text-xs text-text-muted">
              <BreadcrumbItem>
                <BreadcrumbLink render={<Link href="/" />}>
                  Trang chủ
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink render={<Link href="/orders" />}>
                  Lịch sử đơn hàng
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage className="text-brand-navy font-medium font-mono">
                  {code}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          {!order ? (
            <div className="rounded-2xl border border-tech-border bg-white py-16 px-6 text-center">
              <div className="size-12 rounded-2xl bg-brand-indigo-light text-brand-primary flex items-center justify-center mx-auto mb-3">
                <Package className="size-5" />
              </div>
              <p className="text-base font-semibold text-brand-navy">
                Không tìm thấy đơn hàng {code}
              </p>
              <Link href="/orders" className="inline-block mt-4">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="rounded-lg cursor-pointer"
                >
                  Quay lại lịch sử đơn hàng
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-5">
              <section className="overflow-hidden rounded-3xl border border-tech-border bg-white shadow-tech-card">
                <div className="h-1 bg-gradient-to-r from-brand-primary via-sky-400 to-cyan-300" />
                <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
                  <div className="min-w-0 space-y-3">
                    <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-text-muted">
                      <Package className="size-4 text-brand-primary" />
                      Chi tiết đơn hàng
                    </div>
                    <div>
                      <h1 className="break-all font-mono text-xl font-bold tracking-tight text-brand-navy sm:text-2xl">
                        {order.code}
                      </h1>
                      <p className="mt-1.5 text-xs text-text-muted tabular-nums">
                        Đặt lúc {formatOrderDate(order.createdAt)}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={ORDER_STATUS_BADGE[order.status]}>
                        {ORDER_STATUS_LABEL[order.status]}
                      </Badge>
                      <span className="inline-flex items-center rounded-full border border-tech-border bg-surface-card px-3 py-1 text-xs font-medium text-text-secondary">
                        {order.paymentMethod === "cod"
                          ? "Thanh toán COD"
                          : "Chuyển khoản QR"}
                        {" · "}
                        {order.paymentStatus === "paid"
                          ? "Đã thanh toán"
                          : "Chưa thanh toán"}
                      </span>
                    </div>
                  </div>

                  {canCancel && !confirmingCancel && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setConfirmingCancel(true)}
                      className="h-10 shrink-0 cursor-pointer rounded-xl border-rose-200 px-4 font-semibold text-rose-700 hover:bg-rose-50 hover:text-rose-800"
                    >
                      <XCircle className="size-4" />
                      <span>Hủy đơn hàng</span>
                    </Button>
                  )}

                  {canCancel && confirmingCancel && (
                    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-rose-100 bg-rose-50 p-3">
                      <span className="w-full text-xs font-medium text-rose-900 sm:w-auto">
                        Hủy đơn hàng này? Thao tác này không thể hoàn tác.
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setConfirmingCancel(false)}
                        className="rounded-lg cursor-pointer"
                      >
                        Giữ lại
                      </Button>
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        disabled={canceling}
                        onClick={async () => {
                          setCanceling(true);
                          setActionError(null);
                          const result = await cancelCustomerOrder(order.code);
                          setCanceling(false);
                          if (!result.success) {
                            setActionError(result.error);
                            return;
                          }
                          setOrder((current) =>
                            current
                              ? {
                                  ...current,
                                  status: result.data.status,
                                  paymentStatus: result.data.paymentStatus,
                                  events: [
                                    ...current.events,
                                    result.data.event,
                                  ],
                                }
                              : current,
                          );
                          setConfirmingCancel(false);
                        }}
                        className="rounded-lg font-semibold cursor-pointer"
                      >
                        {canceling ? "Đang hủy..." : "Xác nhận hủy"}
                      </Button>
                    </div>
                  )}
                </div>
              </section>
              {actionError && (
                <p role="alert" className="text-sm text-red-600">
                  {actionError}
                </p>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left: Status Progress + Product Snapshot */}
                <div className="space-y-5 lg:col-span-7">
                  <section className="flex items-start gap-3 rounded-2xl border border-sky-100 bg-sky-50/70 p-4 sm:p-5">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-sky-700 shadow-sm">
                      <CalendarDays className="size-5" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="text-sm font-bold text-brand-navy">
                        Dự kiến giao hàng
                      </h2>
                      {order.status === "cancelled" ? (
                        <p className="mt-1 text-sm text-text-secondary">
                          Đơn hàng đã hủy, không có lịch giao hàng.
                        </p>
                      ) : order.status === "delivered" ? (
                        <p className="mt-1 text-sm font-semibold text-emerald-800">
                          Đơn hàng đã được giao.
                        </p>
                      ) : deliveryEstimate ? (
                        <>
                          <p className="mt-1 text-sm font-semibold text-sky-900">
                            {formatDeliveryEstimate(deliveryEstimate)}
                          </p>
                          <p className="mt-1 text-xs text-text-muted">
                            Ước tính 3–5 ngày làm việc sau khi xác nhận, không
                            tính thứ Bảy và Chủ nhật.
                          </p>
                        </>
                      ) : (
                        <p className="mt-1 text-sm text-text-secondary">
                          Ngày giao dự kiến sẽ hiển thị sau khi cửa hàng xác
                          nhận đơn.
                        </p>
                      )}
                    </div>
                  </section>

                  {/* Status Timeline */}
                  <section className="rounded-2xl border border-tech-border bg-white p-4 sm:p-5 space-y-4">
                    <h2 className="text-sm font-bold text-brand-navy">
                      Tiến trình trạng thái
                    </h2>

                    {order.status !== "cancelled" && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {PROGRESS_STEPS.map((step, index) => {
                          const completed = index <= currentStepIndex;
                          const isCurrent = index === currentStepIndex;
                          return (
                            <div
                              key={step}
                              className={`rounded-xl border p-2.5 transition-colors ${
                                isCurrent
                                  ? "border-brand-primary bg-brand-indigo-light/60"
                                  : completed
                                    ? "border-emerald-200 bg-emerald-50/50"
                                    : "border-tech-border bg-surface-card/40"
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <span
                                  className={`size-5 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 ${
                                    isCurrent
                                      ? "bg-brand-primary text-white"
                                      : completed
                                        ? "bg-emerald-600 text-white"
                                        : "bg-slate-200 text-text-muted"
                                  }`}
                                >
                                  {completed ? (
                                    <Check className="size-3" />
                                  ) : (
                                    index + 1
                                  )}
                                </span>
                                <span
                                  className={`text-xs font-semibold ${
                                    completed
                                      ? "text-brand-navy"
                                      : "text-text-muted"
                                  }`}
                                >
                                  {ORDER_STATUS_LABEL[step]}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <ol className="space-y-3 border-l-2 border-tech-border ml-2.5 pl-4">
                      {[...order.events].reverse().map((ev, idx) => (
                        <li key={`${ev.createdAt}-${idx}`} className="relative">
                          <span
                            className={`absolute -left-[21px] top-1 size-2.5 rounded-full border-2 border-white ${
                              ev.toStatus === "cancelled"
                                ? "bg-tech-red"
                                : "bg-brand-primary"
                            }`}
                          />
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <span className="text-xs font-semibold text-brand-navy">
                              {ORDER_STATUS_LABEL[ev.toStatus]}
                            </span>
                            <span className="text-[11px] text-text-subtle tabular-nums">
                              {formatOrderDate(ev.createdAt)}
                            </span>
                          </div>
                          {ev.note && (
                            <p className="text-xs text-text-muted mt-0.5">
                              {ev.note}
                            </p>
                          )}
                        </li>
                      ))}
                    </ol>
                  </section>

                  {/* Product Snapshot (BR-11) */}
                  <section className="rounded-2xl border border-tech-border bg-white overflow-hidden">
                    <div className="px-5 py-4 border-b border-tech-border-subtle flex items-center justify-between gap-2">
                      <h2 className="text-base font-bold text-brand-navy">
                        Sản phẩm trong đơn ({order.items.length})
                      </h2>
                      <span className="text-[11px] text-text-muted">
                        Thông tin &amp; giá lưu tại thời điểm đặt
                      </span>
                    </div>

                    <div className="divide-y divide-tech-border-subtle px-5">
                      {order.items.map((item) => (
                        <div
                          key={item.variantId}
                          className="py-4 flex items-center gap-4"
                        >
                          <div className="relative size-16 rounded-xl overflow-hidden bg-surface-card border border-tech-border shrink-0">
                            {item.imageUrl ? (
                              <Image
                                src={item.imageUrl}
                                alt={item.productName}
                                fill
                                sizes="64px"
                                className="object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-brand-navy text-white text-[10px] font-mono">
                                TG
                              </div>
                            )}
                          </div>

                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-brand-navy">
                              {item.productName}
                            </p>
                            <p className="text-xs text-text-muted mt-0.5">
                              {item.variantLabel} ·{" "}
                              <span className="font-mono">{item.sku}</span>
                            </p>
                            <p className="text-xs text-text-secondary mt-1 tabular-nums">
                              {formatVnd(item.unitPrice)} × {item.quantity}
                            </p>
                          </div>

                          <span className="text-sm font-bold text-brand-navy tabular-nums shrink-0">
                            {formatVnd(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>

                <aside className="space-y-4 lg:col-span-5 lg:sticky lg:top-24">
                  {order.paymentMethod === "online" &&
                    order.paymentStatus === "unpaid" &&
                    order.status !== "cancelled" && (
                      <OnlinePaymentQr
                        orderCode={order.code}
                        amount={order.total}
                        compact
                      />
                    )}

                  <section className="rounded-2xl border border-tech-border bg-white p-5 shadow-tech-card">
                    <div className="flex items-start justify-between gap-3 border-b border-tech-border-subtle pb-4">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                          Tóm tắt thanh toán
                        </p>
                        <h2 className="mt-1 text-sm font-bold text-brand-navy">
                          {order.paymentMethod === "cod"
                            ? "Thanh toán khi nhận hàng"
                            : "Chuyển khoản QR"}
                        </h2>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          order.paymentStatus === "paid"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-800"
                        }`}
                      >
                        {order.paymentStatus === "paid"
                          ? "Đã thanh toán"
                          : "Chưa thanh toán"}
                      </span>
                    </div>

                    <dl className="space-y-3 py-4 text-sm">
                      <div className="flex justify-between gap-3 text-text-secondary">
                        <dt>Tạm tính</dt>
                        <dd className="tabular-nums text-brand-navy">
                          {formatVnd(order.subtotal)}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3 text-text-secondary">
                        <dt>Phí vận chuyển</dt>
                        <dd className="tabular-nums text-brand-navy">
                          {order.shippingFee === 0
                            ? "Miễn phí"
                            : formatVnd(order.shippingFee)}
                        </dd>
                      </div>
                    </dl>

                    <div className="flex items-end justify-between gap-3 border-t border-tech-border-subtle pt-4">
                      <span className="text-sm font-semibold text-brand-navy">
                        Tổng cộng
                      </span>
                      <span className="text-xl font-extrabold tabular-nums text-brand-primary">
                        {formatVnd(order.total)}
                      </span>
                    </div>
                  </section>

                  <section className="rounded-2xl border border-tech-border bg-white p-5">
                    <div className="flex items-center gap-2">
                      <MapPin className="size-4 text-brand-primary" />
                      <h2 className="text-sm font-bold text-brand-navy">
                        Địa chỉ giao hàng
                      </h2>
                    </div>
                    <div className="mt-3 space-y-1 text-sm leading-relaxed text-text-secondary">
                      <p className="font-semibold text-brand-navy">
                        {order.recipientName}
                      </p>
                      <p>{order.phone}</p>
                      <p>
                        {order.addressLine}, {order.province}
                      </p>
                      {order.note && (
                        <p className="pt-1 text-xs text-text-muted">
                          Ghi chú: {order.note}
                        </p>
                      )}
                    </div>
                  </section>

                  <Link
                    href="/orders"
                    className="inline-flex items-center gap-1.5 px-1 text-xs font-medium text-text-muted transition-colors hover:text-brand-navy"
                  >
                    <ArrowLeft className="size-3.5" />
                    <span>Quay lại lịch sử đơn hàng</span>
                  </Link>
                </aside>
              </div>
            </div>
          )}
        </Container>
      </main>
    </StorefrontShell>
  );
}
