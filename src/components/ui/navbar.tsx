"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu as AccountMenu } from "@base-ui/react/menu";
import { Container } from "./container";
import {
  ChevronDown,
  LogOut,
  Menu,
  Package,
  ShoppingCart,
  User,
  UserRound,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth/auth-client";

export interface NavbarProps {
  activePage:
    | "home"
    | "products"
    | "orders"
    | "cart"
    | "checkout"
    | "auth"
    | "profile"
    | "admin";
  cartCount?: number;
  onOpenCart?: () => void;
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
}

export function Navbar({ activePage, cartCount = 0, onOpenCart }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const { data: session, isPending: isSessionPending } = authClient.useSession();
  const router = useRouter();
  const accountInitials =
    session?.user.name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(-2)
      .map((part) => part.charAt(0))
      .join("")
      .toUpperCase() || "U";

  const navLinks: Array<{
    key: NavbarProps["activePage"];
    href: string;
    label: string;
  }> = [
    { key: "home", href: "/", label: "Trang chủ" },
    { key: "products", href: "/products", label: "Trang sản phẩm" },
  ];

  const handleSignOut = async () => {
    setSignOutError(null);
    setIsSigningOut(true);

    try {
      const { error } = await authClient.signOut();
      if (error) {
        setSignOutError(error.message ?? "Không thể đăng xuất.");
        return;
      }

      setMobileMenuOpen(false);
      router.replace("/");
      router.refresh();
    } catch {
      setSignOutError("Không thể kết nối. Vui lòng thử lại.");
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-tech-border">
      <Container className="flex h-16 items-center justify-between gap-5">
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
            className="hidden sm:flex items-center gap-1 h-full"
          >
            {navLinks.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className={`inline-flex h-9 items-center rounded-full px-3 text-sm transition-colors ${
                  activePage === item.key
                    ? "bg-surface-subtle text-brand-navy font-semibold"
                    : "text-text-muted hover:bg-surface-card hover:text-brand-navy font-medium"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Right Side Actions */}
        <div className="flex items-center gap-2">
          {isSessionPending ? (
            <span
              aria-label="Đang kiểm tra phiên đăng nhập"
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-tech-border bg-white text-brand-navy"
            >
              <User className="size-4 animate-pulse" />
            </span>
          ) : session ? (
            <AccountMenu.Root modal={false}>
              <AccountMenu.Trigger
                aria-label={`Mở menu tài khoản: ${session.user.name}`}
                title={session.user.name}
                className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-lg px-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 ${
                  activePage === "profile"
                    ? "bg-brand-indigo-light text-brand-primary"
                    : "text-brand-navy hover:bg-surface-card"
                }`}
              >
                <span className="inline-flex size-8 items-center justify-center rounded-full bg-brand-indigo-light text-xs font-bold text-brand-primary">
                  {accountInitials}
                </span>
                <span className="hidden max-w-28 truncate text-sm font-semibold sm:inline">
                  {session.user.name}
                </span>
                <ChevronDown
                  aria-hidden="true"
                  className="hidden size-4 text-text-muted sm:inline"
                />
              </AccountMenu.Trigger>
              <AccountMenu.Portal>
                <AccountMenu.Positioner side="bottom" align="end">
                  <AccountMenu.Popup className="z-50 min-w-52 overflow-hidden rounded-xl border border-tech-border bg-white p-1.5 shadow-tech-card outline-none">
                    <div className="border-b border-tech-border-subtle px-3 py-2">
                      <p className="truncate text-sm font-semibold text-brand-navy">
                        {session.user.name}
                      </p>
                      <p className="truncate text-xs text-text-muted">
                        {session.user.email}
                      </p>
                    </div>
                    <AccountMenu.LinkItem
                      render={<Link href="/orders" />}
                      closeOnClick
                      className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-text-secondary outline-none hover:bg-surface-card data-[highlighted]:bg-surface-card"
                    >
                      <Package className="size-4" />
                      Đơn hàng
                    </AccountMenu.LinkItem>
                    <AccountMenu.LinkItem
                      render={<Link href="/profile" />}
                      closeOnClick
                      className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-text-secondary outline-none hover:bg-surface-card data-[highlighted]:bg-surface-card"
                    >
                      <User className="size-4" />
                      Hồ sơ
                    </AccountMenu.LinkItem>
                    <AccountMenu.Item
                      onClick={() => void handleSignOut()}
                      disabled={isSigningOut}
                      className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-text-secondary outline-none hover:bg-surface-card data-[highlighted]:bg-surface-card disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <LogOut className="size-4" />
                      {isSigningOut ? "Đang đăng xuất..." : "Đăng xuất"}
                    </AccountMenu.Item>
                  </AccountMenu.Popup>
                </AccountMenu.Positioner>
              </AccountMenu.Portal>
            </AccountMenu.Root>
          ) : (
            <Link
              href="/auth"
              aria-label="Đăng nhập hoặc đăng ký"
              className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-lg px-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 ${
                activePage === "auth"
                  ? "bg-brand-indigo-light text-brand-primary"
                  : "text-text-secondary hover:bg-surface-card hover:text-brand-navy"
              }`}
            >
              <UserRound aria-hidden="true" className="size-4" />
              <span className="hidden sm:inline">Đăng nhập</span>
            </Link>
          )}

          {onOpenCart ? (
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Mở giỏ hàng (${cartCount} sản phẩm)`}
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border border-tech-border bg-white px-3 text-sm font-semibold text-brand-navy transition-colors hover:border-brand-indigo-border hover:bg-surface-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2"
            >
              <ShoppingCart className="size-4" />
              <span>Giỏ hàng</span>
              <span className="flex size-5 items-center justify-center rounded-full bg-brand-primary px-1 text-[11px] font-bold tabular-nums text-white">
                {cartCount}
              </span>
            </button>
          ) : (
            <Link
              href="/cart"
              aria-label={`Xem giỏ hàng (${cartCount} sản phẩm)`}
              className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border px-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 ${
                activePage === "cart"
                  ? "border-brand-indigo-border bg-brand-indigo-light text-brand-primary"
                  : "border-tech-border bg-white text-brand-navy hover:border-brand-indigo-border hover:bg-surface-card"
              }`}
            >
              <ShoppingCart className="size-4" />
              <span>Giỏ hàng</span>
              <span className="flex size-5 items-center justify-center rounded-full bg-brand-primary px-1 text-[11px] font-bold tabular-nums text-white">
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

      {signOutError && (
        <Container>
          <p role="alert" className="pb-2 text-xs text-red-600">
            {signOutError}
          </p>
        </Container>
      )}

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
              href="/orders"
              onClick={() => setMobileMenuOpen(false)}
              className={`px-3 py-2.5 rounded-lg transition-colors ${
                activePage === "orders"
                  ? "bg-brand-indigo-light text-brand-primary font-semibold"
                  : "text-text-secondary hover:bg-surface-card hover:text-brand-navy font-medium"
              }`}
            >
              Đơn hàng
            </Link>
            {isSessionPending ? (
              <span className="px-3 py-2.5 text-text-muted">
                Đang kiểm tra phiên đăng nhập...
              </span>
            ) : session ? (
              <>
                <Link
                  href="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2.5 rounded-lg text-brand-primary font-semibold hover:bg-brand-indigo-light"
                >
                  Hồ sơ · {session.user.name}
                </Link>
                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  disabled={isSigningOut}
                  className="px-3 py-2.5 rounded-lg text-left text-text-secondary hover:bg-surface-card hover:text-brand-navy font-medium disabled:opacity-50"
                >
                  {isSigningOut ? "Đang đăng xuất..." : "Đăng xuất"}
                </button>
              </>
            ) : (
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
            )}
          </Container>
        </div>
      )}
    </header>
  );
}
