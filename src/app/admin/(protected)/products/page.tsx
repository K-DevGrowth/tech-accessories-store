import Link from "next/link";
import PageHeader from "@/components/admin/shared/page-header";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import ProductsTable from "@/features/product/components/products-table";
import { getAdminProducts } from "@/features/product/product-queries";
import { Suspense } from "react";
import { getCategories } from "@/features/category/category-queries";

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="min-h-64 bg-white" />}>
      <ProductsContent />
    </Suspense>
  );
}

export async function ProductsContent() {
  const products = await getAdminProducts();
  const categories = await getCategories();

  return (
    <>
      <PageHeader
        title="Sản phẩm"
        description="Tìm kiếm, lọc và ẩn/hiện sản phẩm trong cửa hàng."
        action={
          <Link href="/admin/products/new">
            <Button variant="primary" size="sm" className="cursor-pointer">
              <Plus className="size-4" />
              <span className="hidden sm:inline">Thêm sản phẩm</span>
              <span className="sm:hidden">Thêm</span>
            </Button>
          </Link>
        }
      />

      <ProductsTable products={products} categories={categories} />
    </>
  );
}
