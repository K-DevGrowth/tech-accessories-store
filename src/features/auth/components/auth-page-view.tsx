"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Navbar } from "@/components/ui/navbar";
import { useCart } from "@/features/product/hooks/use-cart";

type AuthTab = "login" | "register";

export default function AuthPageView() {
  const [activeTab, setActiveTab] = useState<AuthTab>("login");
  const [notice, setNotice] = useState<string | null>(null);
  const cart = useCart();

  const loginEmailId = useId();
  const loginPasswordId = useId();
  const registerNameId = useId();
  const registerEmailId = useId();
  const registerPasswordId = useId();
  const registerConfirmId = useId();

  const handleTabChange = (tab: AuthTab) => {
    setActiveTab(tab);
    setNotice(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface-canvas text-text-main selection:bg-brand-primary selection:text-white font-sans antialiased">
      <Navbar activePage="auth" cartCount={cart.totalCount} />

      <main className="flex-1 py-6 sm:py-10 flex items-center">
        <Container>
          <div className="max-w-md mx-auto rounded-2xl border border-tech-border bg-white p-5 sm:p-6 shadow-tech-card">
            <div className="mb-4 text-center">
              <h1 className="text-xl font-bold tracking-tight text-brand-navy">
                {activeTab === "login" ? "Đăng nhập" : "Đăng ký tài khoản"}
              </h1>
              <p className="text-xs sm:text-sm text-text-muted mt-1">
                {activeTab === "login"
                  ? "Đăng nhập để quản lý giỏ hàng và đơn hàng của bạn."
                  : "Tạo tài khoản TechGear mới chỉ trong vài bước."}
              </p>
            </div>

            {/* Tab Switcher */}
            <div
              role="tablist"
              aria-label="Chọn đăng nhập hoặc đăng ký"
              className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-surface-card border border-tech-border-subtle mb-6"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "login"}
                onClick={() => handleTabChange("login")}
                className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === "login"
                    ? "bg-white text-brand-navy shadow-tech-sm"
                    : "text-text-muted hover:text-brand-navy"
                }`}
              >
                Đăng nhập
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "register"}
                onClick={() => handleTabChange("register")}
                className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === "register"
                    ? "bg-white text-brand-navy shadow-tech-sm"
                    : "text-text-muted hover:text-brand-navy"
                }`}
              >
                Đăng ký
              </button>
            </div>

            {activeTab === "login" ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setNotice(
                    "Giao diện đăng nhập đã sẵn sàng. Phần xác thực sẽ được kết nối sau.",
                  );
                }}
                className="space-y-4"
              >
                <div className="space-y-1.5">
                  <Label htmlFor={loginEmailId}>Email</Label>
                  <Input
                    id={loginEmailId}
                    type="email"
                    placeholder="ban@example.com"
                    required
                    className="h-10"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor={loginPasswordId}>Mật khẩu</Label>
                  <Input
                    id={loginPasswordId}
                    type="password"
                    placeholder="••••••••"
                    required
                    className="h-10"
                  />
                </div>

                {notice && (
                  <p className="text-xs text-brand-primary bg-brand-indigo-light border border-brand-indigo-border rounded-lg px-3 py-2">
                    {notice}
                  </p>
                )}

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full h-10 rounded-lg font-semibold cursor-pointer"
                >
                  Đăng nhập
                </Button>
              </form>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setNotice(
                    "Giao diện đăng ký đã sẵn sàng. Phần xác thực sẽ được kết nối sau.",
                  );
                }}
                className="space-y-4"
              >
                <div className="space-y-1.5">
                  <Label htmlFor={registerNameId}>Họ và tên</Label>
                  <Input
                    id={registerNameId}
                    type="text"
                    placeholder="Nguyễn Văn A"
                    required
                    className="h-10"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor={registerEmailId}>Email</Label>
                  <Input
                    id={registerEmailId}
                    type="email"
                    placeholder="ban@example.com"
                    required
                    className="h-10"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor={registerPasswordId}>Mật khẩu</Label>
                  <Input
                    id={registerPasswordId}
                    type="password"
                    placeholder="Tối thiểu 8 ký tự"
                    required
                    className="h-10"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor={registerConfirmId}>Xác nhận mật khẩu</Label>
                  <Input
                    id={registerConfirmId}
                    type="password"
                    placeholder="Nhập lại mật khẩu"
                    required
                    className="h-10"
                  />
                </div>

                {notice && (
                  <p className="text-xs text-brand-primary bg-brand-indigo-light border border-brand-indigo-border rounded-lg px-3 py-2">
                    {notice}
                  </p>
                )}

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full h-10 rounded-lg font-semibold cursor-pointer"
                >
                  Tạo tài khoản
                </Button>
              </form>
            )}
          </div>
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
