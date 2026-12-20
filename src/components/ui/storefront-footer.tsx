import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container } from "./container";

export function StorefrontFooter() {
  return (
    <footer className="mt-12 border-t border-white/10 bg-brand-navy text-white">
      <Container className="grid gap-10 py-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr] lg:py-14">
        <div className="max-w-sm">
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-lg font-black tracking-tight"
          >
            TECH<span className="text-brand-accent">GEAR</span>
            <span className="size-1.5 rounded-full bg-brand-accent" />
          </Link>
          <p className="mt-3 text-sm leading-6 text-white/65">
            Phụ kiện công nghệ được tuyển chọn cho nhịp sống hiện đại.
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-white/45">
            Khám phá
          </h2>
          <Link
            href="/products"
            className="group flex w-fit items-center gap-1 text-sm text-white/80 transition-colors hover:text-white"
          >
            Sản phẩm
            <ArrowUpRight
              aria-hidden="true"
              className="size-3.5 opacity-0 transition-opacity group-hover:opacity-100"
            />
          </Link>
          <Link
            href="/orders"
            className="group flex w-fit items-center gap-1 text-sm text-white/80 transition-colors hover:text-white"
          >
            Đơn hàng
            <ArrowUpRight
              aria-hidden="true"
              className="size-3.5 opacity-0 transition-opacity group-hover:opacity-100"
            />
          </Link>
        </div>

        <div className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-white/45">
            Hỗ trợ khách hàng
          </h2>
          <a
            href="tel:0909123456"
            className="block w-fit text-sm text-white/80 transition-colors hover:text-white"
          >
            0909 123 456
          </a>
          <a
            href="mailto:support@techgear.vn"
            className="block w-fit text-sm text-white/80 transition-colors hover:text-white"
          >
            support@techgear.vn
          </a>
          <p className="text-xs text-white/45">Thứ 2 – Chủ nhật · 8:00–21:00</p>
        </div>
      </Container>

      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-2 py-4 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 TechGear. Phụ kiện công nghệ chính hãng.</span>
          <span>Giao hàng toàn quốc · Hỗ trợ tận tâm</span>
        </Container>
      </div>
    </footer>
  );
}
