"use client";

import { useId } from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function AdminLoginPage() {
  const emailId = useId();
  const passwordId = useId();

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

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor={emailId}>Email quản trị</Label>
            <Input
              id={emailId}
              type="email"
              required
              className="h-9"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor={passwordId}>Mật khẩu</Label>
            <Input
              id={passwordId}
              type="password"
              placeholder="••••••••"
              required
              className="h-9"
            />
          </div>

          <Button
            type="button"
            variant="primary"
            className="w-full h-9 rounded-lg font-semibold cursor-pointer"
          >
            Đăng nhập Admin
          </Button>
        </div>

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
