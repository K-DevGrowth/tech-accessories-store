"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BatteryCharging,
  Cable,
  ChevronRight,
  CreditCard,
  Headphones,
  Keyboard,
  PackageCheck,
  ShieldCheck,
  Smartphone,
  Truck,
} from "lucide-react";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/ui/product-card";
import { StorefrontShell } from "@/components/ui/storefront-shell";
import { CartDrawer } from "./cart-drawer";
import { useCart } from "../hooks/use-cart";
import { useToast } from "@/components/ui/toast-provider";
import {
  getProductDisplay,
  type ProductWithDetails,
} from "../data/tech-products";
import type { Category } from "@/db/schema/catalog";

interface HomePageViewProps {
  categories?: Category[];
  products?: ProductWithDetails[];
}

export default function HomePageView({
  categories = [],
  products = [],
}: HomePageViewProps) {
  const cart = useCart(products);
  const notify = useToast();
  const featuredProducts = products
    .filter((product) => product.isActive)
    .slice(0, 8);
  const bestsellingProducts = [...products]
    .filter((product) => product.isActive)
    .sort((a, b) => b.minPrice - a.minPrice)
    .slice(0, 8);

  function categoryIcon(category: Category) {
    const value = `${category.slug} ${category.name}`.toLowerCase();
    if (value.includes("sạc") || value.includes("charger")) return BatteryCharging;
    if (value.includes("cáp") || value.includes("cable")) return Cable;
    if (value.includes("tai nghe") || value.includes("audio")) return Headphones;
    if (value.includes("chuột") || value.includes("keyboard") || value.includes("bàn phím")) return Keyboard;
    if (value.includes("op lung") || value.includes("phone") || value.includes("dien thoai")) return Smartphone;
    return PackageCheck;
  }

  return (
    <StorefrontShell
      activePage="home"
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

      <main className="flex-1">
        <section className="py-6 sm:py-10">
          <Container>
            <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
              <div className="overflow-hidden rounded-[1.75rem] bg-surface-subtle lg:grid lg:grid-cols-[1.1fr_0.9fr]">
                <div className="flex min-h-[330px] flex-col justify-center px-6 py-10 sm:px-10 lg:min-h-[460px] lg:px-12">
                  <span className="inline-flex w-fit items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-primary">
                    <span className="size-1.5 rounded-full bg-brand-primary" />
                    TechGear essentials
                  </span>
                  <h1 className="mt-5 max-w-lg text-4xl font-semibold leading-[1.04] tracking-[-0.045em] text-brand-navy sm:text-5xl lg:text-[3.5rem]">
                    Năng lượng cho{" "}
                    <span className="text-brand-primary">
                      mọi hành trình.
                    </span>
                  </h1>
                  <p className="mt-5 max-w-md text-sm leading-6 text-text-secondary sm:text-base sm:leading-7">
                    Sạc nhanh, pin dự phòng và phụ kiện được chọn lọc cho nhịp
                    sống hiện đại.
                  </p>
                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <Link href="/products">
                      <Button
                        variant="primary"
                        size="lg"
                        className="h-11 rounded-full px-6 font-semibold"
                      >
                        Khám phá sản phẩm
                        <ArrowRight className="size-4" />
                      </Button>
                    </Link>
                    <span className="text-xs font-medium text-text-muted">
                      Thiết kế tinh gọn · Hiệu năng mỗi ngày
                    </span>
                  </div>
                </div>
                <div className="relative min-h-[260px] lg:min-h-full">
                  <Image
                    src="/images/powerbank.jpg"
                    alt="Pin sạc dự phòng và phụ kiện công nghệ TechGear"
                    fill
                    preload
                    loading="eager"
                    sizes="(max-width: 1024px) 100vw, 34vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-brand-navy/25 to-transparent" />
                  <span className="absolute bottom-5 left-5 rounded-full border border-white/50 bg-white/85 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-navy backdrop-blur-sm">
                    Phụ kiện công nghệ
                  </span>
                </div>
              </div>

              <Link
                href="/products?category=pin-sac"
                className="group relative min-h-[240px] overflow-hidden rounded-[1.75rem] bg-brand-navy lg:min-h-0"
              >
                <Image
                  src="/images/powerbank-mini.jpg"
                  alt="Pin dự phòng mini TechGear"
                  fill
                  sizes="(max-width: 1024px) 100vw, 34vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-navy/90 via-brand-navy/15 to-transparent" />
                <div className="absolute bottom-0 left-0 p-6 text-white sm:p-7">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/70">
                    Nhỏ gọn, luôn sẵn sàng
                  </p>
                  <p className="mt-2 text-2xl font-semibold tracking-tight">
                    Pin mini mọi lúc mọi nơi
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold">
                    Xem ngay <ChevronRight className="size-3.5" />
                  </span>
                </div>
              </Link>
            </div>
          </Container>
        </section>

        <section className="py-6 sm:py-8 border-t border-tech-border-subtle">
          <Container>
            <div className="mb-4 flex items-end justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-primary">Khám phá</p>
                <h2 className="mt-1 text-xl sm:text-2xl font-bold tracking-tight text-brand-navy">Danh mục nổi bật</h2>
              </div>
              <Link href="/products" className="hidden sm:inline-flex items-center gap-1 text-sm font-medium text-brand-primary">
                Tất cả danh mục <ArrowRight className="size-4" />
              </Link>
            </div>

            {categories.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {categories.slice(0, 5).map((category) => {
                  const Icon = categoryIcon(category);
                  return (
                    <Link
                      key={category.id}
                      href={`/products?category=${encodeURIComponent(category.slug)}`}
                      className="group flex min-h-28 sm:min-h-32 flex-col items-center justify-center gap-3 rounded-2xl border border-tech-border bg-white px-3 text-center transition-all hover:border-brand-indigo-border hover:bg-brand-indigo-light hover:shadow-tech-sm"
                    >
                      <span className="flex size-11 items-center justify-center rounded-xl bg-surface-card text-brand-navy transition-colors group-hover:bg-white group-hover:text-brand-primary">
                        <Icon className="size-6" />
                      </span>
                      <span className="text-sm font-semibold text-brand-navy">{category.name}</span>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-tech-border py-8 text-center text-sm text-text-muted">
                Danh mục đang được cập nhật.
              </p>
            )}
          </Container>
        </section>

        <section className="py-7 sm:py-9 bg-surface-card/50">
          <Container>
            <div className="flex items-baseline justify-between gap-4 mb-5">
              <h2 className="text-lg sm:text-xl font-bold text-brand-navy tracking-tight">
                Sản phẩm mới
              </h2>
              <Link
                href="/products"
                className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-brand-primary hover:text-brand-primary-hover transition-colors"
              >
                <span>Xem tất cả ({products.length})</span>
                <ArrowRight className="size-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 lg:gap-5">
              {featuredProducts.map((product) => {
                const { variantId, ...cardProps } = getProductDisplay(product);
                return (
                  <ProductCard
                    key={product.id}
                    {...cardProps}
                    eager={featuredProducts.indexOf(product) < 4}
                    inCartQuantity={
                      variantId ? (cart.quantities[variantId] ?? 0) : 0
                    }
                    onAddToCart={
                      variantId
                        ? () => {
                            void cart.addVariantToCart(variantId).then((added) => {
                              if (added) notify(`Đã thêm ${product.name} vào giỏ hàng.`);
                            });
                          }
                        : undefined
                    }
                  />
                );
              })}
            </div>
          </Container>
        </section>

        {bestsellingProducts.length > 0 && (
          <section className="py-7 sm:py-9">
            <Container>
              <div className="flex items-baseline justify-between gap-4 mb-5">
                <h2 className="text-lg sm:text-xl font-bold text-brand-navy tracking-tight">Sản phẩm bán chạy</h2>
                <Link href="/products" className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-brand-primary">
                  Xem tất cả <ArrowRight className="size-4" />
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 lg:gap-5">
                {bestsellingProducts.map((product) => {
                  const { variantId, ...cardProps } = getProductDisplay(product);
                  return (
                    <ProductCard
                      key={`best-${product.id}`}
                      {...cardProps}
                      inCartQuantity={variantId ? (cart.quantities[variantId] ?? 0) : 0}
                      onAddToCart={
                        variantId
                          ? () => {
                              void cart.addVariantToCart(variantId).then((added) => {
                                if (added) notify(`Đã thêm ${product.name} vào giỏ hàng.`);
                              });
                            }
                          : undefined
                      }
                    />
                  );
                })}
              </div>
            </Container>
          </section>
        )}

        <section className="border-y border-tech-border bg-white py-5">
          <Container>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
              {[
                { icon: Truck, title: "Giao nhanh", text: "Toàn quốc" },
                { icon: PackageCheck, title: "Miễn phí ship", text: "Từ 500.000đ" },
                { icon: CreditCard, title: "Thanh toán COD", text: "An toàn tiện lợi" },
                { icon: ShieldCheck, title: "Hỗ trợ tận tâm", text: "Trước & sau mua" },
              ].map((item) => (
                <div key={item.title} className="flex items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-indigo-light text-brand-primary">
                    <item.icon className="size-5" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-brand-navy">{item.title}</p>
                    <p className="mt-0.5 text-xs text-text-muted">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </Container>
        </section>
      </main>

    </StorefrontShell>
  );
}
