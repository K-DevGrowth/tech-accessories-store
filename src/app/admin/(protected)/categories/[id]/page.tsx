import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageHeader from "@/components/admin/shared/page-header";
import { Button } from "@/components/ui/button";
import { db } from "@/db/db";
import { CategoryForm } from "@/features/category/components/category-form";

export default function EditCategoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-64 bg-white" />}>
      <EditCategoryContent params={params} />
    </Suspense>
  );
}

async function EditCategoryContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const categoryId = Number(id);
  if (!Number.isSafeInteger(categoryId) || categoryId <= 0) notFound();

  const category = await db.query.categories.findFirst({
    where: { id: categoryId },
  });
  if (!category) notFound();

  return (
    <>
      <PageHeader
        title={`Sửa danh mục: ${category.name}`}
        action={
          <Link href="/admin/categories">
            <Button variant="outline">Quay lại</Button>
          </Link>
        }
      />
      <CategoryForm category={category} />
    </>
  );
}
