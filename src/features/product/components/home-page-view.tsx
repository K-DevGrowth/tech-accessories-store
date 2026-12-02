"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/ui/navbar";
import { ProductCard } from "@/components/ui/product-card";
import { CartDrawer } from "./cart-drawer";
import { useCart } from "../hooks/use-cart";
import {
  TECH_PRODUCTS,
  getProductDisplay,
  type ProductWithDetails,
} from "../data/tech-products";

interface HomePageViewProps {
  products?: ProductWithDetails[];
}

export default function HomePageView({
  products = TECH_PRODUCTS,
}: HomePageViewProps) {
  const cart = useCart(products);
  const featuredProducts = products
    .filter((product) => product.isActive)
    .slice(0, 4);

  return (
    <div className="min-h-screen flex flex-col bg-surface-canvas text-text-main selection:bg-brand-primary selection:text-white font-sans antialiased">
      <Navbar
        activePage="home"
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

      <main className="flex-1">
        {/* Simple Hero */}
        <section className="py-10 sm:py-14 border-b border-tech-border">
          <Container>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-6 space-y-4">
                <span className="tech-caption block">PHỤ KIỆN CÔNG NGHỆ</span>
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-brand-navy leading-tight">
                  Sạc GaN, pin dự phòng và âm thanh di động.
                </h1>
                <p className="text-sm sm:text-base text-text-secondary max-w-lg leading-relaxed">
                  Thiết bị gọn nhẹ, đúng công suất PD 3.1 cho laptop, điện thoại
                  và góc làm việc hằng ngày.
                </p>
                <div className="pt-2">
                  <Link href="/products">
                    <Button
                      variant="primary"
                      size="lg"
                      className="h-10 px-5 rounded-lg font-semibold cursor-pointer"
                    >
                      <span>Xem sản phẩm</span>
                      <ArrowRight className="size-4" />
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="relative aspect-4/3 w-full rounded-2xl overflow-hidden bg-surface-card border border-tech-border">
                  <Image
                    src="/images/powerbank.jpg"
                    alt="Pin sạc dự phòng và phụ kiện công nghệ TechGear"
                    fill
                    preload
                    loading="eager"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </Container>
        </section>

        {/* Featured Products */}
        <section className="py-12 sm:py-16">
          <Container>
            <div className="flex items-baseline justify-between gap-4 mb-7">
              <h2 className="text-xl sm:text-2xl font-bold text-brand-navy tracking-tight">
                Sản phẩm nổi bật
              </h2>
              <Link
                href="/products"
                className="inline-flex items-center gap-1 text-sm font-medium text-brand-primary hover:text-brand-primary-hover transition-colors"
              >
                <span>Xem tất cả ({products.length})</span>
                <ArrowRight className="size-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
              {featuredProducts.map((product) => {
                const { variantId, ...cardProps } = getProductDisplay(product);
                return (
                  <ProductCard
                    key={product.id}
                    {...cardProps}
                    inCartQuantity={
                      variantId ? (cart.quantities[variantId] ?? 0) : 0
                    }
                    onAddToCart={
                      variantId
                        ? () => cart.addVariantToCart(variantId)
                        : undefined
                    }
                  />
                );
              })}
            </div>
          </Container>
        </section>
      </main>

      <footer className="py-8 border-t border-tech-border bg-white text-xs text-text-muted">
        <Container className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span>
            <strong className="font-bold text-brand-navy">TECHGEAR</strong> ·
            Bảo hành 1 đổi 1 (12 tháng) · Giao nhanh 2H
          </span>
          <div className="flex items-center gap-5">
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
