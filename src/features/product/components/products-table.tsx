"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Pencil, Search } from "lucide-react";
import { formatVnd } from "@/features/product/data/tech-products";
import type { Category } from "@/db/schema";

export interface AdminProductRow {
  id: number;
  name: string;
  slug: string;
  skus: string[];
  categorySlug: string;
  categoryName: string;
  brandName: string;
  minPrice: number;
  totalStock: number;
  isActive: boolean;
}

interface ProductsTableProps {
  products: AdminProductRow[];
  categories: Category[];
}

export default function ProductsTable({
  products,
  categories,
}: ProductsTableProps) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [visibilityFilter, setVisibilityFilter] = useState("all");

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((item) => {
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q) ||
        item.skus.some((sku) => sku.toLowerCase().includes(q));

      const matchesCategory =
        categoryFilter === "all" || item.categorySlug === categoryFilter;

      const matchesVisibility =
        visibilityFilter === "all" ||
        (visibilityFilter === "active" && item.isActive) ||
        (visibilityFilter === "hidden" && !item.isActive);

      return matchesSearch && matchesCategory && matchesVisibility;
    });
  }, [products, search, categoryFilter, visibilityFilter]);

  return (
    <>
      {/* Search & Filter Bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-xs sm:p-4">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-[minmax(240px,1fr)_220px_220px]">
          <div className="relative sm:col-span-2 lg:col-span-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <Input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo tên hoặc SKU..."
              className="h-10 pl-9"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Lọc theo danh mục"
            className="h-10 w-full rounded-lg border border-input bg-white px-3 text-sm text-slate-700 outline-none focus-visible:border-ring"
          >
            <option value="all">Tất cả danh mục</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            value={visibilityFilter}
            onChange={(e) => setVisibilityFilter(e.target.value)}
            aria-label="Lọc theo trạng thái hiển thị"
            className="h-10 w-full rounded-lg border border-input bg-white px-3 text-sm text-slate-700 outline-none focus-visible:border-ring"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="active">Đang hiển thị</option>
            <option value="hidden">Đang ẩn</option>
          </select>
        </div>
      </div>

      {/* Products Table */}
      <div className="hidden overflow-x-auto rounded-xl border border-slate-200 bg-white lg:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3 font-semibold">Sản phẩm</th>
              <th className="px-4 py-3 font-semibold">Danh mục</th>
              <th className="px-4 py-3 font-semibold">Thương hiệu</th>
              <th className="px-4 py-3 font-semibold">Giá thấp nhất</th>
              <th className="px-4 py-3 font-semibold">Tồn kho</th>
              <th className="px-4 py-3 font-semibold">Trạng thái</th>
              <th className="px-4 py-3 text-right font-semibold">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredRows.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-12 text-center text-slate-500"
                >
                  Không có sản phẩm nào phù hợp.
                </td>
              </tr>
            ) : (
              filteredRows.map((item) => (
                <tr
                  key={item.id}
                  className="transition-colors hover:bg-slate-50/70"
                >
                  <td className="px-4 py-3 font-semibold text-slate-900">
                    <div className="max-w-72">{item.name}</div>
                    <div className="mt-0.5 font-mono text-[11px] font-normal text-slate-500">
                      {item.skus.join(", ")}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {item.categoryName}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{item.brandName}</td>
                  <td className="px-4 py-3 tabular-nums font-semibold text-slate-900">
                    {formatVnd(item.minPrice)}
                  </td>
                  <td className="px-4 py-3 tabular-nums text-slate-600">
                    {item.totalStock}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={item.isActive ? "green" : "default"}>
                      {item.isActive ? "Đang bán" : "Đang ẩn"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Link href={`/admin/products/${item.id}`}>
                        <Button
                          type="button"
                          size="xs"
                          variant="outline"
                          className="cursor-pointer"
                        >
                          <Pencil className="size-3" />
                          Sửa
                        </Button>
                      </Link>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Responsive product cards */}
      <div className="grid gap-3 lg:hidden">
        {filteredRows.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-10 text-center text-sm text-slate-500">
            Không có sản phẩm nào phù hợp.
          </div>
        ) : (
          filteredRows.map((item) => (
            <article
              key={item.id}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-semibold leading-snug text-slate-950">
                    {item.name}
                  </h2>
                  <p className="mt-1 font-mono text-[11px] text-slate-500">
                    {item.skus.join(", ")}
                  </p>
                </div>
                <Badge
                  variant={item.isActive ? "green" : "default"}
                  className="shrink-0"
                >
                  {item.isActive ? "Đang bán" : "Đang ẩn"}
                </Badge>
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3 border-y border-slate-100 py-3 text-sm">
                <div>
                  <dt className="text-[11px] uppercase tracking-wide text-slate-400">
                    Danh mục
                  </dt>
                  <dd className="mt-1 text-slate-700">{item.categoryName}</dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-wide text-slate-400">
                    Thương hiệu
                  </dt>
                  <dd className="mt-1 text-slate-700">{item.brandName}</dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-wide text-slate-400">
                    Giá thấp nhất
                  </dt>
                  <dd className="mt-1 font-semibold tabular-nums text-slate-950">
                    {formatVnd(item.minPrice)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-wide text-slate-400">
                    Tồn kho
                  </dt>
                  <dd className="mt-1 font-semibold tabular-nums text-slate-950">
                    {item.totalStock}
                  </dd>
                </div>
              </dl>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <Link href={`/admin/products/${item.id}`} className="min-w-0">
                  <Button type="button" variant="outline" className="w-full">
                    <Pencil className="size-4" />
                    Sửa
                  </Button>
                </Link>
              </div>
            </article>
          ))
        )}
      </div>
    </>
  );
}
