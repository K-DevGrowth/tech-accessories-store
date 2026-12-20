import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageHeader from "@/components/admin/shared/page-header";
import { Button } from "@/components/ui/button";
import { db } from "@/db/db";
import { BrandForm } from "@/features/brand/components/brand-form";

export default function EditBrandPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-64 bg-white" />}>
      <EditBrandContent params={params} />
    </Suspense>
  );
}

async function EditBrandContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const brandId = Number(id);
  if (!Number.isSafeInteger(brandId) || brandId <= 0) notFound();

  const brand = await db.query.brands.findFirst({ where: { id: brandId } });
  if (!brand) notFound();

  return (
    <>
      <PageHeader
        title={`Sửa thương hiệu: ${brand.name}`}
        action={
          <Link href="/admin/brands">
            <Button variant="outline">Quay lại</Button>
          </Link>
        }
      />
      <BrandForm brand={brand} />
    </>
  );
}
