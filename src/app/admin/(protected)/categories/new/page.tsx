import Link from "next/link";
import PageHeader from "@/components/admin/shared/page-header";
import { Button } from "@/components/ui/button";
import { CategoryForm } from "@/features/category/components/category-form";

export default function NewCategoryPage() {
  return (
    <>
      <PageHeader
        title="Thêm danh mục"
        description="Tạo danh mục sản phẩm mới."
        action={
          <Link href="/admin/categories">
            <Button variant="outline">Quay lại</Button>
          </Link>
        }
      />
      <CategoryForm />
    </>
  );
}
