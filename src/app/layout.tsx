import type { Metadata } from "next";
import "./globals.css";
import { Geist, Geist_Mono } from "next/font/google";
import { cn } from "@/lib/utils";
import { ToastProvider } from "@/components/ui/toast-provider";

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

export default function RootLayout({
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
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
