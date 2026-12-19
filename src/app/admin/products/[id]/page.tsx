import { Suspense } from "react";
import Link from "next/link";
import PageHeader from "@/components/admin/shared/page-header";
import { Button } from "@/components/ui/button";

export default function EditAdminProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={null}>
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
    </>
  );
}
