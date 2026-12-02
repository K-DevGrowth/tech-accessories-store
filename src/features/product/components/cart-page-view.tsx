"use client";

import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { MAX_QTY_PER_LINE } from "@/db/schema/rules";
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
import { useCart } from "../hooks/use-cart";
import {
  TECH_PRODUCTS,
  formatVnd,
  getPrimaryImage,
  type ProductWithDetails,
} from "../data/tech-products";

interface CartPageViewProps {
  catalog?: ProductWithDetails[];
}

export default function CartPageView({
  catalog = TECH_PRODUCTS,
}: CartPageViewProps) {
  const cart = useCart(catalog);

  return (
    <div className="min-h-screen flex flex-col bg-surface-canvas text-text-main selection:bg-brand-primary selection:text-white font-sans antialiased">
      <Navbar activePage="cart" cartCount={cart.totalCount} />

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
                  Giỏ hàng
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          <div className="flex items-baseline justify-between gap-4 mb-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-brand-navy">
                Giỏ hàng
              </h1>
              <p className="text-xs text-text-muted mt-0.5">
                Tối đa {MAX_QTY_PER_LINE} sản phẩm cho mỗi phiên bản.
              </p>
            </div>

            {cart.items.length > 0 && (
              <button
                type="button"
                onClick={cart.clearCart}
                className="text-xs font-medium text-text-muted hover:text-tech-red transition-colors cursor-pointer"
              >
                Xóa tất cả
              </button>
            )}
          </div>

          {cart.hasIssues && cart.items.length > 0 && (
            <div
              role="alert"
              className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs sm:text-sm text-amber-900 flex items-start gap-2.5"
            >
              <AlertTriangle className="size-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                Một số sản phẩm trong giỏ đã thay đổi giá, hết hàng hoặc bị ẩn.
                Vui lòng kiểm tra lại trước khi giữ trong giỏ.
              </span>
            </div>
          )}

          {cart.items.length === 0 ? (
            <div className="rounded-2xl border border-tech-border bg-white py-16 px-6 text-center">
              <div className="size-12 rounded-2xl bg-brand-indigo-light text-brand-primary flex items-center justify-center mx-auto mb-3">
                <ShoppingBag className="size-5" />
              </div>
              <p className="text-base font-semibold text-brand-navy">
                Giỏ hàng đang trống
              </p>
              <p className="text-xs sm:text-sm text-text-muted mt-1 max-w-sm mx-auto">
                Chọn củ sạc GaN, pin dự phòng hoặc tai nghe từ danh mục sản phẩm
                để thêm vào giỏ.
              </p>
              <Link href="/products" className="inline-block mt-5">
                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  className="h-10 px-5 rounded-lg font-semibold cursor-pointer"
                >
                  Xem sản phẩm
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Line Items */}
              <div className="lg:col-span-8 divide-y divide-tech-border-subtle rounded-2xl border border-tech-border bg-white">
                {cart.items.map(
                  ({
                    product,
                    variant,
                    quantity,
                    priceAtAdd,
                    maxAllowed,
                    isHidden,
                    isOutOfStock,
                    exceedsStock,
                    priceChanged,
                  }) => {
                    const img = getPrimaryImage(product);
                    const thumbUrl = variant.imageUrl ?? img.url;
                    const attrSummary = Object.values(variant.attributes).join(
                      " · ",
                    );
                    const unavailable = isHidden || isOutOfStock;
                    const effectiveQty = unavailable
                      ? 0
                      : Math.min(quantity, maxAllowed);

                    return (
                      <div
                        key={variant.id}
                        className={`p-3.5 sm:p-4 flex flex-col sm:flex-row gap-3.5 ${
                          unavailable ? "bg-surface-card/50" : ""
                        }`}
                      >
                        {/* Thumbnail */}
                        <div className="relative w-full sm:w-24 aspect-4/3 rounded-xl overflow-hidden bg-surface-card border border-tech-border shrink-0">
                          {thumbUrl ? (
                            <Image
                              src={thumbUrl}
                              alt={img.alt}
                              fill
                              sizes="(max-width: 640px) 100vw, 112px"
                              className={`object-cover ${
                                unavailable ? "opacity-60 grayscale" : ""
                              }`}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-brand-navy text-white text-xs font-mono">
                              TECHGEAR
                            </div>
                          )}
                        </div>

                        {/* Details + Controls */}
                        <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap mb-1">
                                <span className="text-[11px] font-medium text-brand-primary">
                                  {product.category.name}
                                </span>
                                {isHidden && (
                                  <Badge variant="red">Đã bị ẩn</Badge>
                                )}
                                {isOutOfStock && (
                                  <Badge variant="red">Hết hàng</Badge>
                                )}
                                {priceChanged && !unavailable && (
                                  <Badge variant="cyan">Giá đã đổi</Badge>
                                )}
                              </div>

                              {isHidden ? (
                                <h2 className="text-sm sm:text-base font-semibold text-text-muted">
                                  {product.name}
                                </h2>
                              ) : (
                                <Link
                                  href={`/products/${product.slug}`}
                                  className="text-sm sm:text-base font-semibold text-brand-navy hover:text-brand-primary transition-colors line-clamp-2"
                                >
                                  {product.name}
                                </Link>
                              )}

                              <p className="text-xs text-text-muted mt-0.5">
                                {attrSummary ? `${attrSummary} · ` : ""}
                                <span className="font-mono">{variant.sku}</span>
                              </p>

                              {priceChanged && (
                                <p className="text-xs text-sky-700 mt-1.5">
                                  Giá cập nhật từ{" "}
                                  <span className="line-through tabular-nums">
                                    {formatVnd(priceAtAdd)}
                                  </span>{" "}
                                  thành{" "}
                                  <strong className="tabular-nums">
                                    {formatVnd(variant.price)}
                                  </strong>
                                  .
                                </p>
                              )}

                              {isHidden && (
                                <p className="text-xs text-rose-700 mt-1.5">
                                  Sản phẩm hoặc phiên bản này hiện đã ngừng kinh
                                  doanh và không được tính vào tạm tính.
                                </p>
                              )}

                              {isOutOfStock && (
                                <p className="text-xs text-rose-700 mt-1.5">
                                  Phiên bản này hiện hết hàng và không được tính
                                  vào tạm tính.
                                </p>
                              )}

                              {exceedsStock && (
                                <div className="text-xs text-amber-800 mt-1.5 flex items-center gap-2 flex-wrap">
                                  <span>
                                    Kho chỉ còn {variant.stock} sản phẩm (tối đa{" "}
                                    {maxAllowed}).
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      cart.setVariantQuantity(
                                        variant.id,
                                        maxAllowed,
                                      )
                                    }
                                    className="font-semibold underline hover:text-brand-navy cursor-pointer"
                                  >
                                    Điều chỉnh về {maxAllowed}
                                  </button>
                                </div>
                              )}
                            </div>

                            <div className="text-left sm:text-right shrink-0">
                              <div className="text-sm sm:text-base font-bold text-brand-navy tabular-nums">
                                {unavailable
                                  ? formatVnd(variant.price)
                                  : formatVnd(variant.price * effectiveQty)}
                              </div>
                              <div className="text-[11px] text-text-muted tabular-nums">
                                {formatVnd(variant.price)} / sản phẩm
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-3 pt-2 border-t border-tech-border-subtle">
                            <div className="flex items-center gap-2.5">
                              <div className="inline-flex items-center rounded-lg border border-tech-border bg-surface-card">
                                <button
                                  type="button"
                                  disabled={unavailable || quantity <= 1}
                                  onClick={() =>
                                    cart.updateQuantity(variant.id, -1)
                                  }
                                  aria-label={`Giảm số lượng ${product.name}`}
                                  className="size-8 inline-flex items-center justify-center text-text-secondary hover:text-brand-navy disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                                >
                                  <Minus className="size-3.5" />
                                </button>
                                <span className="w-9 text-center text-xs font-semibold tabular-nums text-brand-navy">
                                  {quantity}
                                </span>
                                <button
                                  type="button"
                                  disabled={
                                    unavailable || quantity >= maxAllowed
                                  }
                                  onClick={() =>
                                    cart.updateQuantity(variant.id, 1)
                                  }
                                  aria-label={`Tăng số lượng ${product.name}`}
                                  className="size-8 inline-flex items-center justify-center text-text-secondary hover:text-brand-navy disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                                >
                                  <Plus className="size-3.5" />
                                </button>
                              </div>

                              {!unavailable && quantity >= maxAllowed && (
                                <span className="text-[11px] text-text-muted">
                                  Tối đa {maxAllowed}
                                </span>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => cart.removeVariant(variant.id)}
                              aria-label={`Xóa ${product.name} khỏi giỏ hàng`}
                              className="inline-flex items-center gap-1.5 text-xs font-medium text-text-muted hover:text-tech-red transition-colors cursor-pointer"
                            >
                              <Trash2 className="size-3.5" />
                              <span>Xóa</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  },
                )}
              </div>

              {/* Simple Summary */}
              <aside className="lg:col-span-4 rounded-2xl border border-tech-border bg-surface-card p-5 space-y-3.5">
                <h2 className="text-sm font-bold text-brand-navy">
                  Tóm tắt giỏ hàng
                </h2>

                <div className="space-y-2 text-xs sm:text-sm border-y border-tech-border py-3">
                  <div className="flex items-center justify-between text-text-secondary">
                    <span>Số lượng hợp lệ</span>
                    <span className="font-medium text-brand-navy tabular-nums">
                      {cart.activeCount} sản phẩm
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-brand-navy">
                      Tổng tạm tính
                    </span>
                    <span className="text-xl font-extrabold text-brand-navy tabular-nums">
                      {formatVnd(cart.subtotal)}
                    </span>
                  </div>
                </div>

                {cart.items.some((i) => i.isHidden || i.isOutOfStock) && (
                  <p className="text-xs text-text-muted leading-relaxed">
                    Sản phẩm bị ẩn hoặc hết hàng đã được loại khỏi tổng tạm
                    tính.
                  </p>
                )}

                {cart.activeCount > 0 && (
                  <Link href="/checkout" className="block">
                    <Button
                      type="button"
                      variant="primary"
                      size="lg"
                      className="w-full h-10 rounded-lg font-semibold cursor-pointer"
                    >
                      Tiến hành đặt hàng
                    </Button>
                  </Link>
                )}

                <Link
                  href="/products"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-primary hover:text-brand-primary-hover transition-colors"
                >
                  <ArrowLeft className="size-3.5" />
                  <span>Tiếp tục xem sản phẩm</span>
                </Link>
              </aside>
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
