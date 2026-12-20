import Link from "next/link";
import PageHeader from "@/components/admin/shared/page-header";
import { Button } from "@/components/ui/button";
import { BrandForm } from "@/features/brand/components/brand-form";

export default function NewBrandPage() {
  return (
    <>
      <PageHeader
        title="Thêm thương hiệu"
        description="Tạo thương hiệu sản phẩm mới."
        action={
          <Link href="/admin/brands">
            <Button variant="outline">Quay lại</Button>
          </Link>
        }
      />
      <BrandForm />
    </>
  );
}
