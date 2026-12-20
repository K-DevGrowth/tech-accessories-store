import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import PageHeader from "@/components/admin/shared/page-header";
import { Button } from "@/components/ui/button";
import CategoriesTable from "@/features/category/components/categories-table";
import { getCategories } from "@/features/category/category-queries";

export default function CategoriesPage() {
  return (
    <Suspense fallback={<div className="min-h-64 bg-white" />}>
      <CategoriesContent />
    </Suspense>
  );
}

async function CategoriesContent() {
  const categories = await getCategories();
  return (
    <>
      <PageHeader
        title="Danh mục"
        description="Quản lý danh mục sản phẩm trong cửa hàng."
        action={
          <Link href="/admin/categories/new">
            <Button variant="primary" size="sm">
              <Plus className="size-4" />
              Thêm danh mục
            </Button>
          </Link>
        }
      />
      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
        <CategoriesTable categories={categories} />
      </div>
    </>
  );
}
