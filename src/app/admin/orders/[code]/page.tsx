"use client";

import Link from "next/link";
import PageHeader from "@/components/admin/shared/page-header";
import { Button } from "@/components/ui/button";
import { useParams } from "next/navigation";

export default function AdminOrderDetailPage() {
  const params = useParams<{ code: string }>();
  const code = decodeURIComponent(params.code);

  return (
    <PageHeader
      title={`Chi tiết đơn hàng ${code}`}
      action={
        <Link href="/admin/orders">
          <Button variant="outline">Quay lại</Button>
        </Link>
      }
    />
  );
}
