import { Suspense } from "react";
import Link from "next/link";
import PageHeader from "@/components/admin/shared/page-header";
import { Button } from "@/components/ui/button";
import { AdminProductForm } from "@/features/product/components/admin-product-form";
import { getBrands } from "@/features/brand/brand-queries";
import { getCategories } from "@/features/category/category-queries";

export default function EditAdminProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense>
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
  const brands = await getBrands();
  const categories = await getCategories();

  return (
    <>
      <PageHeader
        title={`Chỉnh sửa sản phẩm #${id}`}
        description="Cập nhật thông tin chung, biến thể và hình ảnh sản phẩm."
        action={
          <Link href="/admin/products">
            <Button variant="outline">Quay lại</Button>
          </Link>
        }
      />

      <AdminProductForm
        mode="edit"
        productId={id}
        brands={brands}
        categories={categories}
      />
    </>
  );
}
