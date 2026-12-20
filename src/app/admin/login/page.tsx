"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth/auth-client";

export default function AdminLoginPage() {
  const emailId = useId();
  const passwordId = useId();
  const router = useRouter();
  const [notice, setNotice] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice(null);
    setIsPending(true);

    const formData = new FormData(event.currentTarget);
    try {
      const { error } = await authClient.signIn.email({
        email: String(formData.get("email")),
        password: String(formData.get("password")),
        callbackURL: "/admin",
      });

      if (error) {
        setNotice(error.message ?? "Đăng nhập thất bại.");
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch (error) {
      console.error(error);
      setNotice("Không thể kết nối. Vui lòng thử lại.");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12 font-sans antialiased">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="size-10 rounded-xl bg-brand-navy text-brand-accent flex items-center justify-center font-bold text-sm mb-3">
            <ShieldCheck className="size-5" />
          </div>
          <h1 className="text-xl font-bold text-slate-950">
            Đăng nhập quản trị
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Khu vực dành riêng cho tài khoản quản trị viên TechGear.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor={emailId}>Email quản trị</Label>
            <Input
              id={emailId}
              name="email"
              type="email"
              autoComplete="username"
              required
              className="h-9"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor={passwordId}>Mật khẩu</Label>
            <Input
              id={passwordId}
              name="password"
              type="password"
              placeholder="••••••••"
              autoComplete="current-password"
              required
              className="h-9"
            />
          </div>

          {notice && (
            <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-800">
              {notice}
            </p>
          )}

          <Button
            type="submit"
            variant="primary"
            className="w-full h-9 rounded-lg font-semibold cursor-pointer"
            disabled={isPending}
          >
            {isPending ? "Đang đăng nhập..." : "Đăng nhập Admin"}
          </Button>
        </form>

        <div className="mt-5 pt-4 border-t border-slate-100 text-center">
          <Link
            href="/"
            className="text-xs text-slate-500 hover:text-slate-900 transition-colors"
          >
            ← Quay lại trang bán hàng
          </Link>
        </div>
      </div>
    </div>
  );
}
