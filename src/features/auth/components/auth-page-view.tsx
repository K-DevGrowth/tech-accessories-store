"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StorefrontShell } from "@/components/ui/storefront-shell";
import { useCart } from "@/features/cart/hooks/use-cart";
import { authClient } from "@/lib/auth/auth-client";

type AuthTab = "login" | "register";

export default function AuthPageView({
  redirectTo = "/",
}: {
  redirectTo?: string;
}) {
  const [activeTab, setActiveTab] = useState<AuthTab>("login");
  const [notice, setNotice] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const cart = useCart();
  const router = useRouter();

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

  const handleGoogleSignIn = async () => {
    setNotice(null);
    setIsPending(true);

    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: redirectTo,
      });

      if (error) setNotice(error.message ?? "Đăng nhập Google thất bại.");
    } catch {
      setNotice("Không thể kết nối. Vui lòng thử lại.");
    } finally {
      setIsPending(false);
    }
  };

  const handleEmailSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice(null);
    setIsPending(true);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email"));
    const password = String(formData.get("password"));

    try {
      if (activeTab === "register") {
        const name = String(formData.get("name"));
        const confirmPassword = String(formData.get("confirmPassword"));

        if (password !== confirmPassword) {
          setNotice("Mật khẩu xác nhận không khớp.");
          return;
        }

        const { error } = await authClient.signUp.email({
          name,
          email,
          password,
          callbackURL: redirectTo,
        });

        if (error) {
          setNotice(error.message ?? "Đăng ký tài khoản thất bại.");
          return;
        }
        setLoginEmail(email);
        setActiveTab("login");
        setNotice("Đăng ký thành công. Hãy đăng nhập bằng tài khoản vừa tạo.");
        return;
      } else {
        const { error } = await authClient.signIn.email({
          email,
          password,
          callbackURL: redirectTo,
        });

        if (error) {
          setNotice(error.message ?? "Đăng nhập thất bại.");
          return;
        }
      }

      router.replace(redirectTo);
      router.refresh();
    } catch {
      setNotice("Không thể kết nối. Vui lòng thử lại.");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <StorefrontShell activePage="auth" cartCount={cart.totalCount}>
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
              <form onSubmit={handleEmailSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor={loginEmailId}>Email</Label>
                  <Input
                    id={loginEmailId}
                    name="email"
                    type="email"
                    placeholder="ban@example.com"
                    required
                    className="h-10"
                    value={loginEmail}
                    onChange={(event) => setLoginEmail(event.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor={loginPasswordId}>Mật khẩu</Label>
                  <Input
                    id={loginPasswordId}
                    name="password"
                    type="password"
                    placeholder="••••••••"
                    required
                    className="h-10"
                  />
                </div>

                {notice && (
                  <p
                    role="alert"
                    className="text-xs text-brand-primary bg-brand-indigo-light border border-brand-indigo-border rounded-lg px-3 py-2"
                  >
                    {notice}
                  </p>
                )}

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full h-10 rounded-lg font-semibold cursor-pointer"
                  disabled={isPending}
                >
                  {isPending ? "Đang xử lý..." : "Đăng nhập"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  className="w-full h-10 rounded-lg font-semibold cursor-pointer"
                  onClick={handleGoogleSignIn}
                  disabled={isPending}
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="size-5"
                    fill="none"
                  >
                    <path
                      d="M21.35 12.2c0-.74-.06-1.44-.18-2.12H12v4.01h5.24a4.48 4.48 0 0 1-1.94 2.94v2.55h3.14c1.84-1.69 2.91-4.18 2.91-7.38Z"
                      fill="#4285F4"
                    />
                    <path
                      d="M12 21.75c2.63 0 4.84-.87 6.45-2.37l-3.14-2.55c-.87.58-1.98.93-3.31.93-2.54 0-4.69-1.72-5.46-4.03H3.29v2.63A9.75 9.75 0 0 0 12 21.75Z"
                      fill="#34A853"
                    />
                    <path
                      d="M6.54 13.73a5.86 5.86 0 0 1 0-3.46V7.87H3.29a9.75 9.75 0 0 0 0 8.89l3.25-3.03Z"
                      fill="#FBBC05"
                    />
                    <path
                      d="M12 7.24c1.43 0 2.71.49 3.72 1.45l2.79-2.79A9.38 9.38 0 0 0 12 2.25a9.75 9.75 0 0 0-8.71 5.62l3.25 2.63c.77-2.31 2.92-4.03 5.46-4.03Z"
                      fill="#EA4335"
                    />
                  </svg>
                  Đăng nhập bằng Google
                </Button>
              </form>
            ) : (
              <form onSubmit={handleEmailSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor={registerNameId}>Họ và tên</Label>
                  <Input
                    id={registerNameId}
                    name="name"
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
                    name="email"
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
                    name="password"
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
                    name="confirmPassword"
                    type="password"
                    placeholder="Nhập lại mật khẩu"
                    required
                    className="h-10"
                  />
                </div>

                {notice && (
                  <p
                    role="alert"
                    className="text-xs text-brand-primary bg-brand-indigo-light border border-brand-indigo-border rounded-lg px-3 py-2"
                  >
                    {notice}
                  </p>
                )}

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full h-10 rounded-lg font-semibold cursor-pointer"
                  disabled={isPending}
                >
                  {isPending ? "Đang xử lý..." : "Tạo tài khoản"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  className="w-full h-10 rounded-lg font-semibold cursor-pointer"
                  onClick={handleGoogleSignIn}
                  disabled={isPending}
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="size-5"
                    fill="none"
                  >
                    <path
                      d="M21.35 12.2c0-.74-.06-1.44-.18-2.12H12v4.01h5.24a4.48 4.48 0 0 1-1.94 2.94v2.55h3.14c1.84-1.69 2.91-4.18 2.91-7.38Z"
                      fill="#4285F4"
                    />
                    <path
                      d="M12 21.75c2.63 0 4.84-.87 6.45-2.37l-3.14-2.55c-.87.58-1.98.93-3.31.93-2.54 0-4.69-1.72-5.46-4.03H3.29v2.63A9.75 9.75 0 0 0 12 21.75Z"
                      fill="#34A853"
                    />
                    <path
                      d="M6.54 13.73a5.86 5.86 0 0 1 0-3.46V7.87H3.29a9.75 9.75 0 0 0 0 8.89l3.25-3.03Z"
                      fill="#FBBC05"
                    />
                    <path
                      d="M12 7.24c1.43 0 2.71.49 3.72 1.45l2.79-2.79A9.38 9.38 0 0 0 12 2.25a9.75 9.75 0 0 0-8.71 5.62l3.25 2.63c.77-2.31 2.92-4.03 5.46-4.03Z"
                      fill="#EA4335"
                    />
                  </svg>
                  Đăng ký bằng Google
                </Button>
              </form>
            )}
          </div>
        </Container>
      </main>
    </StorefrontShell>
  );
}
