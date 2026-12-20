import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageHeader from "@/components/admin/shared/page-header";
import { Button } from "@/components/ui/button";
import { db } from "@/db/db";
import { AdminProductForm } from "@/features/product/components/admin-product-form";
import { getBrands } from "@/features/brand/brand-queries";
import { getCategories } from "@/features/category/category-queries";

export default function EditAdminProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-64 bg-white" />}>
      <EditProductContent params={params} />
    </Suspense>
  );
}

async function EditProductContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const productId = Number(id);
  if (!Number.isSafeInteger(productId) || productId <= 0) notFound();

  const [product, brands, categories] = await Promise.all([
    db.query.products.findFirst({
      where: { id: productId },
      with: { variants: true, images: true },
    }),
    getBrands(),
    getCategories(),
  ]);
  if (!product) notFound();

  return (
    <>
      <PageHeader
        title={`Chỉnh sửa: ${product.name}`}
        description="Cập nhật thông tin chung, biến thể và hình ảnh sản phẩm."
        action={
          <Link href="/admin/products">
            <Button variant="outline">Quay lại</Button>
          </Link>
        }
      />
      <AdminProductForm
        brands={brands}
        categories={categories}
        initialProduct={product}
      />
    </>
  );
}
