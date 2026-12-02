"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/ui/navbar";
import { ProductCard } from "@/components/ui/product-card";
import { CartDrawer } from "./cart-drawer";
import { useCart } from "../hooks/use-cart";
import {
  SAMPLE_CATEGORIES,
  TECH_PRODUCTS,
  getProductDisplay,
  type ProductWithDetails,
  type SortOption,
} from "../data/tech-products";
import type { Category } from "@/db/schema/catalog";

interface ProductListingProps {
  categories?: Category[];
  products?: ProductWithDetails[];
}

export default function ProductPage({
  categories = [],
  products = TECH_PRODUCTS,
}: ProductListingProps) {
  const [selectedSlug, setSelectedSlug] = useState<string>("all");
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const cart = useCart(products);

  const activeCategories =
    categories.length > 0 ? categories : SAMPLE_CATEGORIES;

  const filteredProducts = useMemo(() => {
    const activeCat = activeCategories.find((c) => c.slug === selectedSlug);
    const list = products.filter((product) => {
      if (!product.isActive) return false;
      if (selectedSlug === "all") return true;
      return (
        product.category.slug === selectedSlug ||
        (activeCat ? product.categoryId === activeCat.id : false)
      );
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.minPrice - b.minPrice);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.minPrice - a.minPrice);
    }
    return list;
  }, [activeCategories, products, selectedSlug, sortBy]);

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

      <main className="flex-1 py-8 sm:py-10">
        <Container>
          <div className="flex items-baseline justify-between gap-4 mb-5">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-brand-navy">
              Trang sản phẩm
            </h1>
            <span className="text-xs text-text-muted tabular-nums">
              {filteredProducts.length} sản phẩm
            </span>
          </div>

          {/* Simple Category Tabs + Sort */}
          <div className="border-y border-tech-border py-3 mb-7 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Danh mục sản phẩm"
              className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 -mx-1 px-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedSlug === "all"}
                onClick={() => setSelectedSlug("all")}
                className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  selectedSlug === "all"
                    ? "bg-brand-navy text-white"
                    : "text-text-secondary hover:text-brand-navy hover:bg-surface-card"
                }`}
              >
                Tất cả
              </button>

              {activeCategories.map((cat) => {
                const isActive = selectedSlug === cat.slug;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedSlug(cat.slug)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      isActive
                        ? "bg-brand-navy text-white"
                        : "text-text-secondary hover:text-brand-navy hover:bg-surface-card"
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sắp xếp sản phẩm"
              className="h-8 self-start sm:self-auto rounded-lg border border-tech-border bg-white px-2.5 text-xs text-text-secondary outline-none focus:border-brand-primary cursor-pointer"
            >
              <option value="featured">Nổi bật</option>
              <option value="price-asc">Giá: Thấp → Cao</option>
              <option value="price-desc">Giá: Cao → Thấp</option>
            </select>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="py-14 text-center border border-dashed border-tech-border rounded-2xl bg-surface-card/40">
              <p className="text-sm font-medium text-brand-navy">
                Chưa có sản phẩm trong danh mục này.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSelectedSlug("all")}
                className="mt-4 rounded-lg cursor-pointer"
              >
                Xem tất cả sản phẩm
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
              {filteredProducts.map((product, index) => {
                const { variantId, ...cardProps } = getProductDisplay(product);
                return (
                  <ProductCard
                    key={product.id}
                    {...cardProps}
                    eager={index < 4}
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
          )}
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
