"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import PageHeader from "@/components/admin/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  SAMPLE_CATEGORIES,
  TECH_PRODUCTS,
  formatVnd,
} from "@/features/product/data/tech-products";

interface AdminProductRow {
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

const INITIAL_ROWS: AdminProductRow[] = [
  ...TECH_PRODUCTS.map((product) => ({
    id: product.id,
    name: product.name,
    slug: product.slug,
    skus: product.variants.map((v) => v.sku),
    categorySlug: product.category.slug,
    categoryName: product.category.name,
    brandName: product.brand.name,
    minPrice: product.minPrice,
    totalStock: product.variants.reduce((sum, v) => sum + v.stock, 0),
    isActive: product.isActive,
  })),
  {
    id: 9,
    name: "Đế sạc không dây 3-in-1 MagStand Qi2",
    slug: "de-sac-khong-day-3-in-1-magstand-qi2",
    skus: ["TG-QI2-STAND"],
    categorySlug: "sac-gan",
    categoryName: "Sạc GaN",
    brandName: "Anker",
    minPrice: 1590000,
    totalStock: 0,
    isActive: false,
  },
];

export default function ProductsPage() {
  const [rows, setRows] = useState<AdminProductRow[]>(INITIAL_ROWS);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [visibilityFilter, setVisibilityFilter] = useState("all");

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((item) => {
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
  }, [rows, search, categoryFilter, visibilityFilter]);

  const toggleActive = (id: number) => {
    setRows((prev) =>
      prev.map((row) =>
        row.id === id ? { ...row, isActive: !row.isActive } : row,
      ),
    );
  };

  return (
    <>
      <PageHeader
        title="Sản phẩm"
        description="Tìm kiếm, lọc và ẩn/hiện sản phẩm trong cửa hàng."
        action={
          <Link href="/admin/products/new">
            <Button variant="primary" className="cursor-pointer">
              Thêm sản phẩm
            </Button>
          </Link>
        }
      />

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 rounded-lg border border-gray-200 bg-white p-3">
        <Input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm theo tên sản phẩm hoặc SKU..."
          className="h-9 sm:max-w-xs"
        />

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Lọc theo danh mục"
          className="h-9 rounded-lg border border-input bg-white px-2.5 text-sm text-gray-700 outline-none focus-visible:border-ring"
        >
          <option value="all">Tất cả danh mục</option>
          {SAMPLE_CATEGORIES.map((cat) => (
            <option key={cat.id} value={cat.slug}>
              {cat.name}
            </option>
          ))}
        </select>

        <select
          value={visibilityFilter}
          onChange={(e) => setVisibilityFilter(e.target.value)}
          aria-label="Lọc theo trạng thái hiển thị"
          className="h-9 rounded-lg border border-input bg-white px-2.5 text-sm text-gray-700 outline-none focus-visible:border-ring"
        >
          <option value="all">Tất cả trạng thái</option>
          <option value="active">Đang hiển thị</option>
          <option value="hidden">Đang ẩn (soft delete)</option>
        </select>
      </div>

      {/* Products Table */}
      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-600">
            <tr>
              <th className="px-4 py-2.5 font-medium">Sản phẩm</th>
              <th className="px-4 py-2.5 font-medium">Danh mục</th>
              <th className="px-4 py-2.5 font-medium">Thương hiệu</th>
              <th className="px-4 py-2.5 font-medium">Giá thấp nhất</th>
              <th className="px-4 py-2.5 font-medium">Tồn kho</th>
              <th className="px-4 py-2.5 font-medium">Trạng thái</th>
              <th className="px-4 py-2.5 text-right font-medium">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredRows.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                  Không có sản phẩm nào phù hợp.
                </td>
              </tr>
            ) : (
              filteredRows.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-4 py-2.5 font-medium text-gray-900">
                    <div>{item.name}</div>
                    <div className="font-mono text-[11px] text-gray-500">
                      {item.skus.join(", ")}
                    </div>
                  </td>
                  <td className="px-4 py-2.5 text-gray-600">
                    {item.categoryName}
                  </td>
                  <td className="px-4 py-2.5 text-gray-600">
                    {item.brandName}
                  </td>
                  <td className="px-4 py-2.5 tabular-nums font-medium text-gray-900">
                    {formatVnd(item.minPrice)}
                  </td>
                  <td className="px-4 py-2.5 tabular-nums text-gray-600">
                    {item.totalStock}
                  </td>
                  <td className="px-4 py-2.5">
                    <Badge variant={item.isActive ? "green" : "default"}>
                      {item.isActive ? "Đang bán" : "Đang ẩn"}
                    </Badge>
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Link href={`/admin/products/${item.id}`}>
                        <Button
                          type="button"
                          size="xs"
                          variant="outline"
                          className="cursor-pointer"
                        >
                          Sửa
                        </Button>
                      </Link>
                      <Button
                        type="button"
                        size="xs"
                        variant="outline"
                        onClick={() => toggleActive(item.id)}
                        className="cursor-pointer"
                      >
                        {item.isActive ? "Ẩn" : "Hiện"}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
