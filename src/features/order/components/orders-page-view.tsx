"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Package } from "lucide-react";
import { ORDER_STATUS_LABEL } from "@/db/schema/rules";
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
import { Navbar } from "@/components/ui/navbar";
import { CartDrawer } from "@/features/product/components/cart-drawer";
import { useCart } from "@/features/product/hooks/use-cart";
import { formatVnd } from "@/features/product/data/tech-products";
import { useOrders, type OrderStatus } from "../hooks/use-orders";
import { ORDER_STATUS_BADGE, formatOrderDate } from "../order-helpers";

type StatusFilter = "all" | OrderStatus;

const STATUS_FILTERS: Array<{ id: StatusFilter; label: string }> = [
  { id: "all", label: "Tất cả" },
  { id: "pending", label: ORDER_STATUS_LABEL.pending },
  { id: "confirmed", label: ORDER_STATUS_LABEL.confirmed },
  { id: "shipping", label: ORDER_STATUS_LABEL.shipping },
  { id: "delivered", label: ORDER_STATUS_LABEL.delivered },
  { id: "cancelled", label: ORDER_STATUS_LABEL.cancelled },
];

export default function OrdersPageView() {
  const { orders } = useOrders();
  const cart = useCart();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const filteredOrders = useMemo(() => {
    if (statusFilter === "all") return orders;
    return orders.filter((order) => order.status === statusFilter);
  }, [orders, statusFilter]);

  return (
    <div className="min-h-screen flex flex-col bg-surface-canvas text-text-main selection:bg-brand-primary selection:text-white font-sans antialiased">
      <Navbar
        activePage="orders"
        cartCount={cart.totalCount}
        onOpenCart={() => cart.setCartOpen(true)}
      />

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
                <BreadcrumbPage className="text-brand-navy font-medium">
                  Lịch sử đơn hàng
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          <div className="flex items-baseline justify-between gap-4 mb-3.5">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-brand-navy">
              Lịch sử đơn hàng
            </h1>
            <span className="text-xs text-text-muted tabular-nums">
              {filteredOrders.length} đơn hàng
            </span>
          </div>

          {/* Minimal Status Filter Bar */}
          <div className="border-y border-tech-border py-2.5 mb-5">
            <div
              role="tablist"
              aria-label="Lọc theo trạng thái đơn hàng"
              className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 -mx-1 px-1"
            >
              {STATUS_FILTERS.map((tab) => {
                const isActive = statusFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setStatusFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      isActive
                        ? "bg-brand-navy text-white"
                        : "text-text-secondary hover:text-brand-navy hover:bg-surface-card"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="rounded-2xl border border-tech-border bg-white py-14 px-6 text-center">
              <div className="size-12 rounded-2xl bg-brand-indigo-light text-brand-primary flex items-center justify-center mx-auto mb-3">
                <Package className="size-5" />
              </div>
              <p className="text-sm font-semibold text-brand-navy">
                Không có đơn hàng nào ở trạng thái này.
              </p>
              {statusFilter !== "all" ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setStatusFilter("all")}
                  className="mt-4 rounded-lg cursor-pointer"
                >
                  Xem tất cả đơn hàng
                </Button>
              ) : (
                <Link href="/products" className="inline-block mt-4">
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    className="rounded-lg cursor-pointer"
                  >
                    Mua sắm ngay
                  </Button>
                </Link>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredOrders.map((order) => (
                <article
                  key={order.code}
                  className="rounded-2xl border border-tech-border bg-white overflow-hidden"
                >
                  {/* Order Header */}
                  <div className="px-4 py-2.5 bg-surface-card/70 border-b border-tech-border-subtle flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3 flex-wrap">
                      <Link
                        href={`/orders/${order.code}`}
                        className="font-mono text-xs sm:text-sm font-bold text-brand-navy hover:text-brand-primary transition-colors"
                      >
                        {order.code}
                      </Link>
                      <span className="text-xs text-text-muted tabular-nums">
                        {formatOrderDate(order.createdAt)}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <Badge variant={ORDER_STATUS_BADGE[order.status]}>
                        {ORDER_STATUS_LABEL[order.status]}
                      </Badge>
                      <Link
                        href={`/orders/${order.code}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-brand-primary hover:text-brand-primary-hover transition-colors"
                      >
                        <span>Chi tiết</span>
                        <ArrowRight className="size-3.5" />
                      </Link>
                    </div>
                  </div>

                  {/* Order Items */}
                  <div className="px-4 divide-y divide-tech-border-subtle">
                    {order.items.map((item) => (
                      <div
                        key={item.variantId}
                        className="py-2.5 flex items-center gap-3"
                      >
                        <div className="relative size-11 rounded-lg overflow-hidden bg-surface-card border border-tech-border shrink-0">
                          {item.imageUrl ? (
                            <Image
                              src={item.imageUrl}
                              alt={item.productName}
                              fill
                              sizes="44px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-brand-navy text-white text-[10px] font-mono">
                              TG
                            </div>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <p className="text-xs sm:text-sm font-semibold text-brand-navy line-clamp-1">
                            {item.productName}
                          </p>
                          <p className="text-[11px] text-text-muted">
                            {item.variantLabel} · SL: {item.quantity}
                          </p>
                        </div>

                        <span className="text-xs sm:text-sm font-semibold text-brand-navy tabular-nums shrink-0">
                          {formatVnd(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Order Footer Summary */}
                  <div className="px-4 py-2.5 border-t border-tech-border-subtle bg-surface-card/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div className="text-text-muted truncate">
                      <span className="font-medium text-text-secondary">
                        {order.recipientName}
                      </span>{" "}
                      · {order.addressLine}, {order.province} ·{" "}
                      <span>
                        {order.paymentMethod === "cod"
                          ? "COD"
                          : "Thanh toán trực tuyến"}
                      </span>
                    </div>

                    <div className="flex items-baseline gap-2 shrink-0">
                      <span className="text-text-muted">Tổng cộng:</span>
                      <span className="text-sm sm:text-base font-extrabold text-brand-navy tabular-nums">
                        {formatVnd(order.total)}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </Container>
      </main>

      <footer className="py-5 border-t border-tech-border bg-white text-xs text-text-muted">
        <Container className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span>
            <strong className="font-bold text-brand-navy">TECHGEAR</strong> ·
            Phụ kiện công nghệ
          </span>
          <div className="flex items-center gap-5">
            <Link href="/" className="hover:text-brand-navy transition-colors">
              Trang chủ
            </Link>
            <Link
              href="/products"
              className="hover:text-brand-navy transition-colors"
            >
              Trang sản phẩm
            </Link>
            <Link
              href="/admin"
              className="hover:text-brand-navy transition-colors"
            >
              Admin dashboard
            </Link>
            <span>© 2026</span>
          </div>
        </Container>
      </footer>
    </div>
  );
}
