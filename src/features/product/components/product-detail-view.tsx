"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Check, Minus, Plus, Star } from "lucide-react";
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
import { CartDrawer } from "./cart-drawer";
import { useCart } from "../hooks/use-cart";
import {
  TECH_PRODUCTS,
  formatVnd,
  getPrimaryImage,
  getPrimaryVariant,
  type ProductWithDetails,
} from "../data/tech-products";

interface ProductDetailViewProps {
  product: ProductWithDetails;
  catalog?: ProductWithDetails[];
}

function formatReviewDate(date: Date): string {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date(date));
}

export default function ProductDetailView({
  product,
  catalog = TECH_PRODUCTS,
}: ProductDetailViewProps) {
  const defaultVariant = getPrimaryVariant(product);
  const [selectedVariantId, setSelectedVariantId] = useState<
    number | undefined
  >(defaultVariant?.id);
  const [selectedImageUrl, setSelectedImageUrl] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);

  const activeVariants = product.variants.filter((v) => v.isActive);
  const currentVariant =
    activeVariants.find((v) => v.id === selectedVariantId) ??
    defaultVariant ??
    product.variants[0];

  const primaryImage = getPrimaryImage(product);
  const displayImageUrl =
    selectedImageUrl ?? currentVariant?.imageUrl ?? primaryImage.url;

  const stock = currentVariant?.stock ?? 0;
  const inStock = stock > 0;
  const maxAddable = inStock ? Math.min(MAX_QTY_PER_LINE, stock) : 1;
  const clampedQuantity = Math.min(quantity, maxAddable);
  const price = currentVariant?.price ?? product.minPrice;

  const cart = useCart(catalog);
  const inCartQuantity = currentVariant
    ? (cart.quantities[currentVariant.id] ?? 0)
    : 0;
  const reachedCartLimit = inStock && inCartQuantity >= maxAddable;

  const attributeEntries = currentVariant
    ? Object.entries(currentVariant.attributes)
    : [];

  const visibleReviews = useMemo(
    () => (product.reviews ?? []).filter((review) => !review.isHidden),
    [product.reviews],
  );

  const averageRating = useMemo(() => {
    if (visibleReviews.length === 0) return null;
    const sum = visibleReviews.reduce((acc, r) => acc + r.rating, 0);
    return (sum / visibleReviews.length).toFixed(1);
  }, [visibleReviews]);

  const handleSelectVariant = (variantId: number) => {
    setSelectedVariantId(variantId);
    setSelectedImageUrl(null);
    setQuantity(1);
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface-canvas text-text-main selection:bg-brand-primary selection:text-white font-sans antialiased">
      <Navbar
        activePage="products"
        cartCount={cart.totalCount}
        onOpenCart={() => cart.setCartOpen(true)}
      />

      <CartDrawer
        open={cart.cartOpen}
        onOpenChange={cart.setCartOpen}
        items={cart.items}
        totalCount={cart.totalCount}
        subtotal={cart.subtotal}
        checkoutNote={cart.checkoutNote}
        onUpdateQuantity={cart.updateQuantity}
        onCheckout={() =>
          cart.setCheckoutNote(
            "Đã lưu đơn nháp trong phiên hiện tại. Cổng thanh toán sẽ sớm được kết nối.",
          )
        }
      />

      <main className="flex-1 py-8 sm:py-12">
        <Container>
          {/* Breadcrumb */}
          <Breadcrumb className="mb-6">
            <BreadcrumbList className="text-xs text-text-muted">
              <BreadcrumbItem>
                <BreadcrumbLink render={<Link href="/" />}>
                  Trang chủ
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink render={<Link href="/products" />}>
                  Trang sản phẩm
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage className="text-brand-navy font-medium line-clamp-1">
                  {product.name}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          {/* Product Detail Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Large Product Imagery */}
            <div className="lg:col-span-7 space-y-3">
              <div className="relative aspect-4/3 w-full rounded-2xl overflow-hidden bg-surface-card border border-tech-border">
                {displayImageUrl ? (
                  <Image
                    src={displayImageUrl}
                    alt={primaryImage.alt}
                    fill
                    preload
                    loading="eager"
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-brand-navy text-white font-mono text-sm tracking-widest">
                    TECHGEAR
                  </div>
                )}
              </div>

              {product.images.length > 1 && (
                <div className="grid grid-cols-4 gap-3">
                  {product.images.map((img) => {
                    const isSelected = displayImageUrl === img.url;
                    return (
                      <button
                        key={img.id}
                        type="button"
                        onClick={() => setSelectedImageUrl(img.url)}
                        aria-label={img.alt ?? product.name}
                        className={`relative aspect-4/3 rounded-xl overflow-hidden bg-surface-card border transition-colors cursor-pointer ${
                          isSelected
                            ? "border-brand-primary ring-2 ring-brand-primary/20"
                            : "border-tech-border hover:border-tech-border-strong"
                        }`}
                      >
                        <Image
                          src={img.url}
                          alt={img.alt ?? product.name}
                          fill
                          sizes="(max-width: 1024px) 25vw, 14vw"
                          className="object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Product Information */}
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-2.5">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <Badge variant="brand">{product.category.name}</Badge>
                  <span className="text-xs font-medium text-text-muted">
                    {product.brand.name}
                  </span>
                  {averageRating && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-brand-navy">
                      <Star className="size-3.5 fill-amber-400 text-amber-400" />
                      <span className="tabular-nums">{averageRating}</span>
                      <span className="text-text-muted">
                        ({visibleReviews.length})
                      </span>
                    </span>
                  )}
                </div>

                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-brand-navy leading-snug">
                  {product.name}
                </h1>
              </div>

              {/* Price & Specific Stock State */}
              <div className="py-4 border-y border-tech-border flex items-center justify-between gap-4">
                <span className="text-2xl sm:text-3xl font-extrabold text-brand-navy tabular-nums">
                  {formatVnd(price)}
                </span>

                <Badge variant={inStock ? "green" : "red"}>
                  {inStock ? `Còn ${stock} sản phẩm` : "Hết hàng"}
                </Badge>
              </div>

              {product.description && (
                <p className="text-sm sm:text-base text-text-secondary leading-relaxed">
                  {product.description}
                </p>
              )}

              {/* Variant Selector (shown only when multiple variants exist) */}
              {activeVariants.length > 1 && (
                <div className="space-y-2">
                  <span className="text-xs font-medium text-text-muted">
                    Phiên bản
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {activeVariants.map((variant) => {
                      const isSelected = variant.id === currentVariant?.id;
                      const label =
                        Object.values(variant.attributes).join(" · ") ||
                        variant.sku;
                      return (
                        <button
                          key={variant.id}
                          type="button"
                          onClick={() => handleSelectVariant(variant.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                            isSelected
                              ? "bg-brand-navy text-white border-brand-navy"
                              : "bg-white text-text-secondary border-tech-border hover:border-brand-navy"
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Attributes & SKU */}
              {(attributeEntries.length > 0 || currentVariant?.sku) && (
                <dl className="rounded-xl bg-surface-card border border-tech-border p-4 space-y-2.5 text-xs">
                  {attributeEntries.map(([key, value]) => (
                    <div
                      key={key}
                      className="flex items-center justify-between gap-4"
                    >
                      <dt className="text-text-muted">{key}</dt>
                      <dd className="font-medium text-brand-navy text-right">
                        {value}
                      </dd>
                    </div>
                  ))}
                  {currentVariant?.sku && (
                    <div className="flex items-center justify-between gap-4 pt-2 border-t border-tech-border-subtle">
                      <dt className="text-text-muted">Mã SKU</dt>
                      <dd className="font-mono text-text-secondary">
                        {currentVariant.sku}
                      </dd>
                    </div>
                  )}
                </dl>
              )}

              {/* Quantity (1..MAX_QTY_PER_LINE) & Add to Cart */}
              <div className="space-y-3 pt-1">
                <div className="flex items-center gap-3">
                  <div
                    className="inline-flex items-center h-11 rounded-lg border border-tech-border bg-white shrink-0"
                    aria-label="Chọn số lượng"
                  >
                    <button
                      type="button"
                      disabled={!inStock || clampedQuantity <= 1}
                      onClick={() =>
                        setQuantity((prev) => Math.max(1, prev - 1))
                      }
                      aria-label="Giảm số lượng"
                      className="size-10 inline-flex items-center justify-center text-text-secondary hover:text-brand-navy disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <Minus className="size-3.5" />
                    </button>
                    <span className="w-8 text-center text-sm font-semibold tabular-nums text-brand-navy">
                      {inStock ? clampedQuantity : 0}
                    </span>
                    <button
                      type="button"
                      disabled={!inStock || clampedQuantity >= maxAddable}
                      onClick={() =>
                        setQuantity((prev) => Math.min(maxAddable, prev + 1))
                      }
                      aria-label="Tăng số lượng"
                      className="size-10 inline-flex items-center justify-center text-text-secondary hover:text-brand-navy disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <Plus className="size-3.5" />
                    </button>
                  </div>

                  <Button
                    type="button"
                    variant="primary"
                    size="lg"
                    disabled={!inStock || !currentVariant || reachedCartLimit}
                    onClick={() => {
                      if (currentVariant) {
                        cart.addVariantToCart(
                          currentVariant.id,
                          clampedQuantity,
                        );
                      }
                    }}
                    className="flex-1 h-11 rounded-lg font-semibold cursor-pointer"
                  >
                    {!inStock ? (
                      <span>Tạm hết hàng</span>
                    ) : reachedCartLimit ? (
                      <>
                        <Check className="size-4" />
                        <span>Đã tối đa trong giỏ ({inCartQuantity})</span>
                      </>
                    ) : inCartQuantity > 0 ? (
                      <>
                        <Check className="size-4" />
                        <span>Thêm vào giỏ ({inCartQuantity} đã chọn)</span>
                      </>
                    ) : (
                      <>
                        <Plus className="size-4" />
                        <span>Thêm vào giỏ hàng</span>
                      </>
                    )}
                  </Button>
                </div>

                <Link
                  href="/products"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-text-muted hover:text-brand-navy transition-colors"
                >
                  <ArrowLeft className="size-3.5" />
                  <span>Quay lại trang sản phẩm</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Minimal Product Reviews Section */}
          <section className="mt-12 pt-10 border-t border-tech-border">
            <div className="flex items-baseline justify-between gap-4 mb-6">
              <h2 className="text-lg sm:text-xl font-bold text-brand-navy">
                Đánh giá sản phẩm
              </h2>
              {averageRating && (
                <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-brand-navy">
                  <Star className="size-4 fill-amber-400 text-amber-400" />
                  <span className="tabular-nums font-bold">
                    {averageRating}/5
                  </span>
                  <span className="text-text-muted">
                    ({visibleReviews.length} đánh giá)
                  </span>
                </span>
              )}
            </div>

            {visibleReviews.length === 0 ? (
              <p className="text-sm text-text-muted">
                Chưa có đánh giá nào cho sản phẩm này.
              </p>
            ) : (
              <div className="divide-y divide-tech-border-subtle border border-tech-border rounded-2xl bg-white px-5">
                {visibleReviews.map((review) => (
                  <div key={review.id} className="py-4 space-y-1.5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span className="text-sm font-semibold text-brand-navy">
                          {review.user.name}
                        </span>
                        <div
                          className="flex items-center gap-0.5"
                          aria-label={`${review.rating} trên 5 sao`}
                        >
                          {Array.from({ length: 5 }).map((_, idx) => (
                            <Star
                              key={idx}
                              className={`size-3.5 ${
                                idx < review.rating
                                  ? "fill-amber-400 text-amber-400"
                                  : "text-slate-200"
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <span className="text-xs text-text-subtle tabular-nums">
                        {formatReviewDate(review.createdAt)}
                      </span>
                    </div>

                    {review.comment && (
                      <p className="text-sm text-text-secondary leading-relaxed">
                        {review.comment}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </Container>
      </main>

      <footer className="py-8 border-t border-tech-border bg-white text-xs text-text-muted">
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
