"use client";

import { useState } from "react";
import Link from "next/link";
import PageHeader from "@/components/admin/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { formatVnd } from "@/features/product/data/tech-products";

type Period = "day" | "week";

const DASHBOARD_DATA: Record<
  Period,
  {
    stats: Array<{ label: string; value: string }>;
    revenueBars: Array<{ label: string; amount: number }>;
  }
> = {
  day: {
    stats: [
      { label: "Số đơn hàng", value: "12" },
      { label: "Doanh thu", value: formatVnd(14850000) },
      { label: "Chờ xác nhận", value: "3" },
      { label: "Sắp hết hàng", value: "2" },
    ],
    revenueBars: [
      { label: "08:00 - 10:00", amount: 2450000 },
      { label: "10:00 - 12:00", amount: 4180000 },
      { label: "12:00 - 14:00", amount: 1890000 },
      { label: "14:00 - 16:00", amount: 3640000 },
      { label: "16:00 - 18:00", amount: 2690000 },
    ],
  },
  week: {
    stats: [
      { label: "Số đơn hàng", value: "78" },
      { label: "Doanh thu", value: formatVnd(96420000) },
      { label: "Chờ xác nhận", value: "5" },
      { label: "Sắp hết hàng", value: "2" },
    ],
    revenueBars: [
      { label: "Thứ 2", amount: 11200000 },
      { label: "Thứ 3", amount: 14600000 },
      { label: "Thứ 4", amount: 12900000 },
      { label: "Thứ 5", amount: 16450000 },
      { label: "Thứ 6", amount: 18920000 },
      { label: "Thứ 7", amount: 13200000 },
      { label: "Chủ nhật", amount: 9150000 },
    ],
  },
};

const LOW_STOCK_ITEMS = [
  {
    productId: 2,
    name: "Pin sạc dự phòng Blade HD 100W Siêu mỏng",
    sku: "TG-BLADE100-BLK",
    variant: "20.000mAh · 100W",
    stock: 3,
  },
  {
    productId: 7,
    name: "Giá đỡ sạc MagSafe ô tô MagPro 15W tản nhiệt",
    sku: "TG-MAGPRO-15W",
    variant: "15W MagSafe · Sò lạnh Peltier",
    stock: 2,
  },
  {
    productId: 4,
    name: "Pin sạc dự phòng MagSafe Magnetic Mini 10.000mAh",
    sku: "TG-MAGMINI-10K",
    variant: "10.000mAh · 15W MagSafe",
    stock: 5,
  },
];

export default function AdminPage() {
  const [period, setPeriod] = useState<Period>("day");
  const current = DASHBOARD_DATA[period];
  const maxRevenue = Math.max(...current.revenueBars.map((b) => b.amount), 1);

  return (
    <>
      <PageHeader
        title="Tổng quan"
        description="Theo dõi số đơn hàng, doanh thu và cảnh báo tồn kho."
        action={
          <div
            role="tablist"
            aria-label="Khoảng thời gian thống kê"
            className="inline-flex rounded-lg border border-gray-200 bg-white p-0.5 text-xs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={period === "day"}
              onClick={() => setPeriod("day")}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer ${
                period === "day"
                  ? "bg-brand-navy text-white"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Theo ngày
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={period === "week"}
              onClick={() => setPeriod("week")}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer ${
                period === "week"
                  ? "bg-brand-navy text-white"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Theo tuần
            </button>
          </div>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {current.stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-lg border border-gray-200 bg-white p-3.5"
          >
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-xs font-medium text-gray-500">{stat.label}</p>
              <span className="text-[11px] text-gray-400">
                {period === "day" ? "Hôm nay" : "7 ngày"}
              </span>
            </div>
            <p className="mt-1.5 text-xl font-bold text-gray-900 tabular-nums">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Revenue + Low-stock side-by-side */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <section className="lg:col-span-5 rounded-lg border border-gray-200 bg-white p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-900">
              Doanh thu {period === "day" ? "theo ngày" : "theo tuần"}
            </h2>
            <span className="text-xs text-gray-500">
              {period === "day" ? "Hôm nay" : "7 ngày gần nhất"}
            </span>
          </div>

          <div className="space-y-2.5">
            {current.revenueBars.map((bar) => {
              const widthPercent = Math.round((bar.amount / maxRevenue) * 100);
              return (
                <div key={bar.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-600">{bar.label}</span>
                    <span className="font-semibold text-gray-900 tabular-nums">
                      {formatVnd(bar.amount)}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-gray-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-brand-primary transition-all duration-300"
                      style={{ width: `${widthPercent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-7 rounded-lg border border-gray-200 bg-white overflow-hidden">
          <div className="px-4 py-2.5 border-b border-gray-200 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-900">
              Cảnh báo sắp hết hàng
            </h2>
            <Link
              href="/admin/products"
              className="text-xs font-medium text-brand-primary hover:underline"
            >
              Quản lý sản phẩm
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-600">
                <tr>
                  <th className="px-3.5 py-2.5 font-medium">Sản phẩm</th>
                  <th className="px-3.5 py-2.5 font-medium">SKU</th>
                  <th className="px-3.5 py-2.5 font-medium">Biến thể</th>
                  <th className="px-3.5 py-2.5 font-medium">Tồn kho</th>
                  <th className="px-3.5 py-2.5 text-right font-medium">
                    Trạng thái
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {LOW_STOCK_ITEMS.map((item) => (
                  <tr key={item.sku} className="hover:bg-gray-50">
                    <td className="px-3.5 py-2.5 font-medium text-gray-900">
                      <Link
                        href={`/admin/products/${item.productId}`}
                        className="hover:text-brand-primary transition-colors line-clamp-1"
                      >
                        {item.name}
                      </Link>
                    </td>
                    <td className="px-3.5 py-2.5 font-mono text-xs text-gray-600">
                      {item.sku}
                    </td>
                    <td className="px-3.5 py-2.5 text-xs text-gray-600">
                      {item.variant}
                    </td>
                    <td className="px-3.5 py-2.5 font-semibold tabular-nums text-gray-900">
                      {item.stock}
                    </td>
                    <td className="px-3.5 py-2.5 text-right">
                      <Badge variant={item.stock <= 3 ? "red" : "cyan"}>
                        {item.stock <= 3 ? "Rất thấp" : "Sắp hết"}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  );
}
