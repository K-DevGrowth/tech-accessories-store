"use client";

import {
  ComponentProps,
  startTransition,
  useActionState,
  useState,
} from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createProduct, updateProduct } from "../product-actions";

type Option = { id: number; name: string };

interface EditableProduct {
  id: number;
  slug: string;
  name: string;
  description: string;
  categoryId: number;
  brandId: number;
  isActive: boolean;
  variants: Array<{
    id: number;
    sku: string;
    price: number;
    stock: number;
    attributes: Record<string, string>;
    imageUrl: string | null;
    isActive: boolean;
  }>;
  images: Array<{ url: string; alt: string | null; sortOrder: number }>;
}

const newVariant = (key: number, id?: number) => ({
  key,
  id,
  sku: "",
  price: "",
  stock: "0",
  attributes: "",
  imageUrl: "",
  isActive: true,
});

const newImage = (key: number) => ({ key, url: "", alt: "" });

const select =
  "h-9 w-full rounded-lg border border-input bg-white px-3 text-sm text-gray-700 outline-none focus-visible:border-ring";

export function AdminProductForm({
  categories,
  brands,
  initialProduct,
}: {
  categories: Option[];
  brands: Option[];
  initialProduct?: EditableProduct;
}) {
  const [state, formAction, isPending] = useActionState(
    initialProduct ? updateProduct : createProduct,
    null,
  );
  const [variants, setVariants] = useState(() =>
    initialProduct
      ? initialProduct.variants.map((variant) => ({
          ...newVariant(variant.id, variant.id),
          sku: variant.sku,
          price: String(variant.price),
          stock: String(variant.stock),
          attributes: JSON.stringify(variant.attributes),
          imageUrl: variant.imageUrl ?? "",
          isActive: variant.isActive,
        }))
      : [newVariant(0)],
  );
  const [images, setImages] = useState<ReturnType<typeof newImage>[]>(() =>
    initialProduct
      ? initialProduct.images.map((image, index) => ({
          ...newImage(index),
          url: image.url,
          alt: image.alt ?? "",
        }))
      : [],
  );

  function updateVariant(
    key: number,
    patch: Partial<ReturnType<typeof newVariant>>,
  ) {
    setVariants((list) =>
      list.map((v) => (v.key === key ? { ...v, ...patch } : v)),
    );
  }

  function updateImage(
    key: number,
    patch: Partial<ReturnType<typeof newImage>>,
  ) {
    setImages((list) =>
      list.map((i) => (i.key === key ? { ...i, ...patch } : i)),
    );
  }

  // Dùng onSubmit thay vì <form action> để React KHÔNG reset form khi action trả lỗi
  const handleSubmit: NonNullable<ComponentProps<"form">["onSubmit"]> = (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    if (initialProduct) formData.set("productId", String(initialProduct.id));
    formData.set("variants", JSON.stringify(variants));
    formData.set(
      "images",
      JSON.stringify(
        images.map((image, sortOrder) => ({ ...image, sortOrder })),
      ),
    );
    startTransition(() => formAction(formData));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <section className="rounded-lg border border-gray-200 bg-white p-4 sm:p-5">
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-gray-900">
            Thông tin sản phẩm
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="product-name">Tên sản phẩm</Label>
            <Input
              id="product-name"
              name="name"
              placeholder="Tên sản phẩm"
              required
              defaultValue={initialProduct?.name}
              className="h-9"
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="product-slug">Slug</Label>
            <Input
              id="product-slug"
              name="slug"
              placeholder="ten-san-pham"
              required
              defaultValue={initialProduct?.slug}
              className="h-9 font-mono text-sm"
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="product-description">Mô tả</Label>
            <textarea
              id="product-description"
              name="description"
              rows={4}
              defaultValue={initialProduct?.description}
              className="w-full rounded-lg border border-input bg-white px-3 py-2 text-sm text-gray-700 outline-none focus-visible:border-ring"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="product-category">Danh mục</Label>
            <select
              id="product-category"
              name="categoryId"
              required
              defaultValue={initialProduct ? String(initialProduct.categoryId) : ""}
              className={select}
            >
              <option value="" disabled>
                Chọn danh mục
              </option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="product-brand">Thương hiệu</Label>
            <select
              id="product-brand"
              name="brandId"
              required
              defaultValue={initialProduct ? String(initialProduct.brandId) : ""}
              className={select}
            >
              <option value="" disabled>
                Chọn thương hiệu
              </option>
              {brands.map((brand) => (
                <option key={brand.id} value={brand.id}>
                  {brand.name}
                </option>
              ))}
            </select>
          </div>

          <label className="flex items-center gap-2 text-sm text-gray-700 sm:col-span-2">
            <input
              type="checkbox"
              name="isActive"
              defaultChecked={initialProduct?.isActive ?? true}
            />
            Đang bán
          </label>
        </div>
      </section>

      <section className="rounded-lg border border-gray-200 bg-white p-4 sm:p-5">
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-gray-900">Biến thể</h2>
        </div>
        <div className="space-y-3">
          {variants.map((variant, index) => (
            <fieldset
              key={variant.key}
              className="grid gap-3 rounded-lg border border-gray-200 p-3 sm:grid-cols-3 sm:p-4"
            >
              <legend className="px-1 text-xs font-medium text-gray-500">
                Biến thể {index + 1}
              </legend>
              <div className="space-y-1.5">
                <Label htmlFor={`variant-sku-${variant.key}`}>SKU</Label>
                <Input
                  id={`variant-sku-${variant.key}`}
                  required
                  value={variant.sku}
                  onChange={(e) =>
                    updateVariant(variant.key, { sku: e.target.value })
                  }
                  className="h-9 font-mono text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={`variant-price-${variant.key}`}>Giá (VND)</Label>
                <Input
                  id={`variant-price-${variant.key}`}
                  type="number"
                  min={1}
                  step={1}
                  required
                  value={variant.price}
                  onChange={(e) =>
                    updateVariant(variant.key, { price: e.target.value })
                  }
                  className="h-9"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={`variant-stock-${variant.key}`}>Tồn kho</Label>
                <Input
                  id={`variant-stock-${variant.key}`}
                  type="number"
                  min={0}
                  step={1}
                  required
                  value={variant.stock}
                  onChange={(e) =>
                    updateVariant(variant.key, { stock: e.target.value })
                  }
                  className="h-9"
                />
              </div>
              <div className="space-y-1.5 sm:col-span-3">
                <Label htmlFor={`variant-attributes-${variant.key}`}>
                  Thuộc tính
                </Label>
                <Input
                  id={`variant-attributes-${variant.key}`}
                  placeholder='{"Màu":"Đen"}'
                  value={variant.attributes}
                  onChange={(e) =>
                    updateVariant(variant.key, { attributes: e.target.value })
                  }
                  className="h-9 font-mono text-sm"
                />
              </div>
              <div className="space-y-1.5 sm:col-span-3">
                <Label htmlFor={`variant-image-${variant.key}`}>
                  URL ảnh biến thể
                </Label>
                <Input
                  id={`variant-image-${variant.key}`}
                  placeholder="URL ảnh biến thể"
                  value={variant.imageUrl}
                  onChange={(e) =>
                    updateVariant(variant.key, { imageUrl: e.target.value })
                  }
                  className="h-9"
                />
              </div>
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={variant.isActive}
                  onChange={(e) =>
                    updateVariant(variant.key, { isActive: e.target.checked })
                  }
                />
                Đang bán
              </label>
              {variants.length > 1 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setVariants((list) =>
                      list.filter((item) => item.key !== variant.key),
                    )
                  }
                  className="sm:col-span-2 sm:justify-self-end"
                >
                  Xóa biến thể
                </Button>
              )}
            </fieldset>
          ))}
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setVariants((list) => [...list, newVariant(Date.now())])}
          className="mt-3"
        >
          Thêm biến thể
        </Button>
      </section>

      <section className="rounded-lg border border-gray-200 bg-white p-4 sm:p-5">
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-gray-900">Hình ảnh</h2>
        </div>
        <div className="space-y-3">
          {images.map((image, index) => (
            <div
              key={image.key}
              className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]"
            >
              <div className="space-y-1.5">
                <Label htmlFor={`image-url-${image.key}`}>
                  URL ảnh {index + 1}
                </Label>
                <Input
                  id={`image-url-${image.key}`}
                  required
                  value={image.url}
                  onChange={(e) =>
                    updateImage(image.key, { url: e.target.value })
                  }
                  className="h-9"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={`image-alt-${image.key}`}>Mô tả ảnh</Label>
                <Input
                  id={`image-alt-${image.key}`}
                  value={image.alt}
                  onChange={(e) =>
                    updateImage(image.key, { alt: e.target.value })
                  }
                  className="h-9"
                />
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setImages((list) =>
                    list.filter((item) => item.key !== image.key),
                  )
                }
                className="self-end"
              >
                Xóa
              </Button>
            </div>
          ))}
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setImages((list) => [...list, newImage(Date.now())])}
          className="mt-3"
        >
          Thêm ảnh
        </Button>
      </section>

      {state && !state.success && (
        <p
          role="alert"
          className="whitespace-pre-line rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {state.error}
        </p>
      )}

      <div className="flex justify-end">
        <Button type="submit" variant="primary" disabled={isPending}>
          {isPending
            ? "Đang lưu..."
            : initialProduct
              ? "Lưu thay đổi"
              : "Tạo sản phẩm"}
        </Button>
      </div>
    </form>
  );
}
