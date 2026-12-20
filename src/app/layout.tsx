import type { Metadata } from "next";
import "./globals.css";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import { ToastProvider } from "@/components/ui/toast-provider";
import { CartProvider } from "@/features/product/cart-provider";
import { CartStateProvider } from "@/features/product/cart-state-provider";
import { cn } from "@/lib/utils";

const geist = Geist({
  subsets: ["latin", "vietnamese"],
  variable: "--font-geist-sans",
});

const geistMono = Geist_Mono({
  subsets: ["latin", "vietnamese"],
  variable: "--font-geist-mono",
});

export const metadata: Metadata = {
  title: "TechGear | Phụ Kiện Công Nghệ & Sạc GaN Cao Cấp",
  description:
    "Hệ thống sản phẩm phụ kiện công nghệ cao cấp: củ sạc GaN nhanh, cáp siêu bền, pin dự phòng và trạm kết nối thông minh.",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="vi"
      className={cn(
        "h-full antialiased scroll-smooth",
        geist.variable,
        geistMono.variable,
      )}
      data-scroll-behavior="smooth"
    >
      <body className="min-h-full flex flex-col bg-surface-canvas text-text-main font-sans">
        <ToastProvider>
          <Suspense
            fallback={<CartProvider initialItems={[]}>{children}</CartProvider>}
          >
            <CartStateProvider>{children}</CartStateProvider>
          </Suspense>
        </ToastProvider>
      </body>
    </html>
  );
}
