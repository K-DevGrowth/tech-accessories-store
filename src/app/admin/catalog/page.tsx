import PageHeader from "@/components/admin/shared/page-header";
import { Suspense } from "react";
import Link from "next/link";
import CategoriesTable from "@/features/category/components/categories-table";
import { getCategories } from "@/features/category/category-queries";
import { CreateCategoryDialog } from "@/features/category/components/create-category-dialog";

export default function CatalogPage() {
  return (
    <Suspense>
      <CatalogBody />
    </Suspense>
  );
}

async function CatalogBody() {
  return (
    <>
      <PageHeader title="Danh mục" action={<CreateCategoryDialog />} />

      <div className="space-y-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex gap-6">
            <Link
              href="?tab=categories"
              replace
              className={`border-b-2 pb-3 text-sm font-medium transition-colors`}
            >
              Danh mục
            </Link>
            <Link
              href="?tab=brands"
              replace
              className={`border-b-2 pb-3 text-sm font-medium transition-colors `}
            >
              Hãng
            </Link>
          </nav>
        </div>

        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
          <Suspense>
            <CatalogContent />
          </Suspense>
        </div>
      </div>
    </>
  );
}

async function CatalogContent() {
  const categories = await getCategories();
  return <CategoriesTable categories={categories} />;
}
