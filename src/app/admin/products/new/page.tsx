import Link from "next/link";
import PageHeader from "@/components/admin/shared/page-header";
import { Button } from "@/components/ui/button";
import { AdminProductForm } from "@/features/product/components/admin-product-form";
import { getBrands } from "@/features/brand/brand-queries";
import { getCategories } from "@/features/category/category-queries";

export default async function NewAdminProductPage() {
  const brands = await getBrands();
  const categories = await getCategories();

  return (
    <>
      <PageHeader
        title="Thêm sản phẩm"
        description="Điền thông tin chung, biến thể và hình ảnh sản phẩm."
        action={
          <Link href="/admin/products">
            <Button variant="outline">Quay lại</Button>
          </Link>
        }
      />

      <AdminProductForm mode="create" brands={brands} categories={categories} />
    </>
  );
}
