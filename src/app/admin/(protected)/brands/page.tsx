import PageHeader from "@/components/admin/shared/page-header";
import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getBrands } from "@/features/brand/brand-queries";
import BrandsTable from "@/features/brand/components/brands-table";

export default function BrandsPage() {
  return (
    <Suspense fallback={<div className="min-h-64 bg-white" />}>
      <BrandsContent />
    </Suspense>
  );
}

async function BrandsContent() {
  const brands = await getBrands();
  return (
    <>
      <PageHeader
        title="Thương hiệu"
        description="Quản lý thương hiệu sản phẩm trong cửa hàng."
        action={
          <Link href="/admin/brands/new">
            <Button variant="primary" size="sm">
              <Plus className="size-4" />
              Thêm thương hiệu
            </Button>
          </Link>
        }
      />
      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
        <BrandsTable brands={brands} />
      </div>
    </>
  );
}
