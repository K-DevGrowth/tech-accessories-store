"use client";

import { useState } from "react";
import Link from "next/link";
import { Container } from "./container";
import { Menu, ShoppingCart, User, X } from "lucide-react";

export interface NavbarProps {
  activePage: "home" | "products" | "orders" | "cart" | "checkout" | "auth" | "admin";
  cartCount?: number;
  onOpenCart?: () => void;
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
}

export function Navbar({ activePage, cartCount = 0, onOpenCart }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks: Array<{
    key: NavbarProps["activePage"];
    href: string;
    label: string;
  }> = [
    { key: "home", href: "/", label: "Trang chủ" },
    { key: "products", href: "/products", label: "Trang sản phẩm" },
    { key: "orders", href: "/orders", label: "Đơn hàng" },
    { key: "admin", href: "/admin", label: "Admin dashboard" },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-tech-border">
      <Container className="flex items-center justify-between h-14 gap-6">
        {/* Brand Logo & Navigation Tabs */}
        <div className="flex items-center gap-8 h-full shrink-0">
          <Link href="/" className="flex items-center gap-1.5 group">
            <span className="font-black text-xl tracking-tight text-brand-navy flex items-center">
              TECH<span className="text-brand-primary">GEAR</span>
              <span className="w-1.5 h-1.5 rounded-full bg-brand-primary ml-0.5 inline-block group-hover:scale-125 transition-transform" />
            </span>
          </Link>

          <nav
            aria-label="Điều hướng chính"
            className="hidden sm:flex items-center gap-6 h-full"
          >
            {navLinks.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className={`h-full inline-flex items-center text-sm transition-colors border-b-2 pt-0.5 ${
                  activePage === item.key
                    ? "border-brand-primary text-brand-primary font-semibold"
                    : "border-transparent text-text-muted hover:text-brand-navy font-medium"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Right Side Actions */}
        <div className="flex items-center gap-2">
          <Link
            href="/auth"
            aria-label="Đăng nhập hoặc đăng ký"
            className={`inline-flex items-center justify-center gap-1.5 h-9 px-2.5 sm:px-3.5 rounded-lg text-xs font-semibold border transition-colors shrink-0 ${
              activePage === "auth"
                ? "bg-brand-indigo-light border-brand-indigo-border text-brand-primary"
                : "bg-white border-tech-border text-brand-navy hover:border-brand-navy hover:bg-surface-card"
            }`}
          >
            <User className="size-4" />
            <span className="hidden sm:inline">Đăng nhập</span>
          </Link>

          {onOpenCart ? (
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Mở giỏ hàng (${cartCount} sản phẩm)`}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold bg-brand-navy hover:bg-brand-navy-surface text-white transition-colors cursor-pointer shrink-0 shadow-tech-sm"
            >
              <ShoppingCart className="size-4" />
              <span>Giỏ hàng</span>
              <span className="min-w-5 h-5 px-1 rounded-full bg-brand-primary text-white text-[11px] font-bold tabular-nums flex items-center justify-center">
                {cartCount}
              </span>
            </button>
          ) : (
            <Link
              href="/cart"
              aria-label={`Xem giỏ hàng (${cartCount} sản phẩm)`}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors shrink-0 shadow-tech-sm ${
                activePage === "cart"
                  ? "bg-brand-primary text-white"
                  : "bg-brand-navy hover:bg-brand-navy-surface text-white"
              }`}
            >
              <ShoppingCart className="size-4" />
              <span>Giỏ hàng</span>
              <span
                className={`min-w-5 h-5 px-1 rounded-full text-[11px] font-bold tabular-nums flex items-center justify-center ${
                  activePage === "cart"
                    ? "bg-white text-brand-primary"
                    : "bg-brand-primary text-white"
                }`}
              >
                {cartCount}
              </span>
            </Link>
          )}

          {/* Mobile Hamburger Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="sm:hidden inline-flex items-center justify-center size-9 rounded-lg text-text-secondary hover:text-brand-navy hover:bg-surface-card transition-colors cursor-pointer"
            aria-label={mobileMenuOpen ? "Đóng menu" : "Mở menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
          >
            {mobileMenuOpen ? (
              <X className="size-5" />
            ) : (
              <Menu className="size-5" />
            )}
          </button>
        </div>
      </Container>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          className="sm:hidden border-t border-tech-border-subtle bg-white"
        >
          <Container className="py-3 flex flex-col gap-1 text-sm">
            {navLinks.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2.5 rounded-lg transition-colors ${
                  activePage === item.key
                    ? "bg-brand-indigo-light text-brand-primary font-semibold"
                    : "text-text-secondary hover:bg-surface-card hover:text-brand-navy font-medium"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/auth"
              onClick={() => setMobileMenuOpen(false)}
              className={`px-3 py-2.5 rounded-lg transition-colors ${
                activePage === "auth"
                  ? "bg-brand-indigo-light text-brand-primary font-semibold"
                  : "text-text-secondary hover:bg-surface-card hover:text-brand-navy font-medium"
              }`}
            >
              Đăng nhập / Đăng ký
            </Link>
          </Container>
        </div>
      )}
    </header>
  );
}
