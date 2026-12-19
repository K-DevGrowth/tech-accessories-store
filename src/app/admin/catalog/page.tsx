import PageHeader from "@/components/admin/shared/page-header";
import { Suspense } from "react";
import Link from "next/link";
import CategoriesTable from "@/features/category/components/categories-table";
import { getCategories } from "@/features/category/category-queries";
import { CreateCategoryDialog } from "@/features/category/components/create-category-dialog";
import { getBrands } from "@/features/brand/brand-queries";
import BrandsTable from "@/features/brand/components/brands-table";

export default function CatalogPage(props: PageProps<"/admin/catalog">) {
  return (
    <Suspense fallback={null}>
      <CatalogBody searchParams={props.searchParams} />
    </Suspense>
  );
}

async function CatalogBody({
  searchParams,
}: {
  searchParams: PageProps<"/admin/catalog">["searchParams"];
}) {
  const { tab } = await searchParams;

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
            <CatalogContent tab={tab} />
          </Suspense>
        </div>
      </div>
    </>
  );
}

async function CatalogContent({ tab }: { tab?: string | string[] }) {
  if (tab === "brands") {
    const brands = await getBrands();
    return <BrandsTable brands={brands} />;
  }

  const categories = await getCategories();
  return <CategoriesTable categories={categories} />;
}
