"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TECH_PRODUCTS } from "../data/tech-products";
import type { Brand, Category } from "@/db/schema";

interface AdminProductFormProps {
  mode: "create" | "edit";
  productId?: string;
  brands: Brand[];
  categories: Category[];
}

interface VariantDraft {
  key: number;
  sku: string;
  attributes: string;
  price: string;
  stock: string;
  imageUrl: string;
  isActive: boolean;
}

interface ImageDraft {
  key: number;
  url: string;
  alt: string;
  sortOrder: string;
}

export function AdminProductForm({
  mode,
  productId,
  brands,
  categories,
}: AdminProductFormProps) {
  const existingProduct =
    mode === "edit"
      ? TECH_PRODUCTS.find((p) => String(p.id) === productId)
      : undefined;

  const [notice, setNotice] = useState<string | null>(null);
  const [variants, setVariants] = useState<VariantDraft[]>(() => {
    if (existingProduct && existingProduct.variants.length > 0) {
      return existingProduct.variants.map((v) => ({
        key: v.id,
        sku: v.sku,
        attributes: JSON.stringify(v.attributes),
        price: String(v.price),
        stock: String(v.stock),
        imageUrl: v.imageUrl ?? "",
        isActive: v.isActive,
      }));
    }
    return [
      {
        key: 1,
        sku: "",
        attributes: "",
        price: "",
        stock: "0",
        imageUrl: "",
        isActive: true,
      },
    ];
  });

  const [images, setImages] = useState<ImageDraft[]>(() => {
    if (existingProduct && existingProduct.images.length > 0) {
      return existingProduct.images.map((img) => ({
        key: img.id,
        url: img.url,
        alt: img.alt ?? "",
        sortOrder: String(img.sortOrder),
      }));
    }
    return [{ key: 1, url: "", alt: "", sortOrder: "0" }];
  });

  const nameId = useId();
  const slugId = useId();
  const categoryId = useId();
  const brandId = useId();
  const descriptionId = useId();
  const activeId = useId();

  const addVariantRow = () => {
    setVariants((prev) => [
      ...prev,
      {
        key: Date.now(),
        sku: "",
        attributes: "",
        price: "",
        stock: "0",
        imageUrl: "",
        isActive: true,
      },
    ]);
  };

  const removeVariantRow = (key: number) => {
    setVariants((prev) =>
      prev.length > 1 ? prev.filter((item) => item.key !== key) : prev,
    );
  };

  const addImageRow = () => {
    setImages((prev) => [
      ...prev,
      { key: Date.now(), url: "", alt: "", sortOrder: String(prev.length) },
    ]);
  };

  const removeImageRow = (key: number) => {
    setImages((prev) =>
      prev.length > 1 ? prev.filter((item) => item.key !== key) : prev,
    );
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setNotice(
          `Đã ghi nhận dữ liệu mẫu trên form ${mode === "create" ? "thêm" : `sửa (#${productId ?? ""})`} (chưa nối API/DB).`,
        );
      }}
      className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start"
    >
      {/* Left: General Info + Images */}
      <div className="xl:col-span-5 space-y-4">
        <section className="rounded-lg border border-gray-200 bg-white p-4 space-y-3">
          <h2 className="text-sm font-semibold text-gray-900">
            Thông tin chung
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor={nameId} className="text-xs">
                Tên sản phẩm
              </Label>
              <Input
                id={nameId}
                name="name"
                defaultValue={existingProduct?.name ?? ""}
                placeholder="Nhập tên sản phẩm"
                required
                className="h-8 text-xs"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor={slugId} className="text-xs">
                Slug
              </Label>
              <Input
                id={slugId}
                name="slug"
                defaultValue={existingProduct?.slug ?? ""}
                placeholder="vd-ten-san-pham"
                required
                className="h-8 font-mono text-xs"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor={categoryId} className="text-xs">
                Danh mục
              </Label>
              <select
                id={categoryId}
                name="categoryId"
                defaultValue={
                  existingProduct ? String(existingProduct.categoryId) : ""
                }
                required
                className="h-8 w-full rounded-lg border border-input bg-white px-2 text-xs text-gray-700 outline-none focus-visible:border-ring"
              >
                <option value="" disabled>
                  Chọn danh mục
                </option>
                {categories.map((cat) => (
                  <option key={cat.id} value={String(cat.id)}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <Label htmlFor={brandId} className="text-xs">
                Thương hiệu
              </Label>
              <select
                id={brandId}
                name="brandId"
                defaultValue={
                  existingProduct ? String(existingProduct.brandId) : ""
                }
                required
                className="h-8 w-full rounded-lg border border-input bg-white px-2 text-xs text-gray-700 outline-none focus-visible:border-ring"
              >
                <option value="" disabled>
                  Chọn thương hiệu
                </option>
                {brands.map((brand) => (
                  <option key={brand.id} value={String(brand.id)}>
                    {brand.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor={descriptionId} className="text-xs">
              Mô tả sản phẩm
            </Label>
            <textarea
              id={descriptionId}
              name="description"
              rows={2}
              defaultValue={existingProduct?.description ?? ""}
              placeholder="Nhập mô tả chi tiết sản phẩm..."
              className="w-full rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            />
          </div>

          <label
            htmlFor={activeId}
            className="inline-flex items-center gap-2 text-xs text-gray-700 cursor-pointer"
          >
            <input
              id={activeId}
              name="isActive"
              type="checkbox"
              defaultChecked={existingProduct?.isActive ?? true}
              className="rounded border-gray-300"
            />
            <span>Hiển thị sản phẩm (isActive)</span>
          </label>
        </section>

        <section className="rounded-lg border border-gray-200 bg-white overflow-hidden">
          <div className="px-4 py-2.5 border-b border-gray-200 flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-gray-900">
              Hình ảnh sản phẩm
            </h2>
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={addImageRow}
              className="cursor-pointer"
            >
              <Plus className="size-3" />
              <span>Thêm ảnh</span>
            </Button>
          </div>

          <div className="divide-y divide-gray-200">
            {images.map((image, index) => (
              <div
                key={image.key}
                className="p-3 grid grid-cols-12 gap-2 items-center"
              >
                <div className="col-span-6">
                  <Input
                    type="text"
                    name={`images[${index}].url`}
                    defaultValue={image.url}
                    placeholder="URL ảnh (/images/... hoặc https://...)"
                    className="h-8 text-xs"
                  />
                </div>
                <div className="col-span-3">
                  <Input
                    name={`images[${index}].alt`}
                    defaultValue={image.alt}
                    placeholder="Alt"
                    className="h-8 text-xs"
                  />
                </div>
                <div className="col-span-2">
                  <Input
                    type="number"
                    min={0}
                    name={`images[${index}].sortOrder`}
                    defaultValue={image.sortOrder}
                    className="h-8 text-xs tabular-nums"
                  />
                </div>
                <div className="col-span-1 text-right">
                  <button
                    type="button"
                    disabled={images.length <= 1}
                    onClick={() => removeImageRow(image.key)}
                    aria-label="Xóa ảnh"
                    className="p-1 text-gray-400 hover:text-red-600 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Right: Variants + Actions */}
      <div className="xl:col-span-7 space-y-4">
        <section className="rounded-lg border border-gray-200 bg-white overflow-hidden">
          <div className="px-4 py-2.5 border-b border-gray-200 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-gray-900">
                Biến thể sản phẩm
              </h2>
              <p className="text-[11px] text-gray-500">
                Tối thiểu 1 biến thể (SKU, giá VND, tồn kho).
              </p>
            </div>
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={addVariantRow}
              className="cursor-pointer"
            >
              <Plus className="size-3" />
              <span>Thêm biến thể</span>
            </Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-gray-200 bg-gray-50 uppercase text-gray-600">
                <tr>
                  <th className="px-3 py-2 font-medium">SKU</th>
                  <th className="px-3 py-2 font-medium">Thuộc tính</th>
                  <th className="px-3 py-2 font-medium">Giá (VND)</th>
                  <th className="px-3 py-2 font-medium">Kho</th>
                  <th className="px-3 py-2 font-medium">Ảnh URL</th>
                  <th className="px-3 py-2 font-medium">Bán</th>
                  <th className="px-3 py-2 text-right font-medium">Xóa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {variants.map((variant, index) => (
                  <tr key={variant.key}>
                    <td className="px-3 py-2 min-w-28">
                      <Input
                        name={`variants[${index}].sku`}
                        defaultValue={variant.sku}
                        placeholder="SKU"
                        required
                        className="h-8 font-mono text-xs"
                      />
                    </td>
                    <td className="px-3 py-2 min-w-32">
                      <Input
                        name={`variants[${index}].attributes`}
                        defaultValue={variant.attributes}
                        placeholder='{"Màu":"Đen"}'
                        className="h-8 text-xs"
                      />
                    </td>
                    <td className="px-3 py-2 min-w-24">
                      <Input
                        type="number"
                        min={0}
                        name={`variants[${index}].price`}
                        defaultValue={variant.price}
                        placeholder="0"
                        required
                        className="h-8 text-xs tabular-nums"
                      />
                    </td>
                    <td className="px-3 py-2 min-w-18">
                      <Input
                        type="number"
                        min={0}
                        name={`variants[${index}].stock`}
                        defaultValue={variant.stock}
                        required
                        className="h-8 text-xs tabular-nums"
                      />
                    </td>
                    <td className="px-3 py-2 min-w-32">
                      <Input
                        type="text"
                        name={`variants[${index}].imageUrl`}
                        defaultValue={variant.imageUrl}
                        placeholder="/images/..."
                        className="h-8 text-xs"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="checkbox"
                        name={`variants[${index}].isActive`}
                        defaultChecked={variant.isActive}
                        aria-label="Kích hoạt biến thể"
                      />
                    </td>
                    <td className="px-3 py-2 text-right">
                      <button
                        type="button"
                        disabled={variants.length <= 1}
                        onClick={() => removeVariantRow(variant.key)}
                        aria-label="Xóa biến thể"
                        className="p-1 text-gray-400 hover:text-red-600 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {notice && (
          <p className="text-xs text-brand-primary bg-brand-indigo-light border border-brand-indigo-border rounded-lg px-3 py-2">
            {notice}
          </p>
        )}

        <div className="flex items-center justify-end gap-3">
          <Link href="/admin/products">
            <Button type="button" variant="outline" className="cursor-pointer">
              Hủy
            </Button>
          </Link>
          <Button type="submit" variant="primary" className="cursor-pointer">
            Lưu sản phẩm
          </Button>
        </div>
      </div>
    </form>
  );
}
