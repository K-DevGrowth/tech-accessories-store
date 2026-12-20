"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Brand } from "@/db/schema/catalog";
import { saveBrand } from "../brand-actions";

export function BrandForm({
  brand,
}: {
  brand?: Pick<Brand, "id" | "name" | "slug">;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const formData = new FormData(event.currentTarget);

    try {
      const result = await saveBrand(formData, brand?.id);
      if (!result.success) {
        setError(result.error);
        return;
      }
      router.push("/admin/brands");
      router.refresh();
    } catch (submitError) {
      console.error(submitError);
      setError("Không thể lưu thương hiệu. Vui lòng thử lại.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-2xl space-y-5 rounded-xl border border-gray-200 bg-white p-5"
    >
      <div className="space-y-2">
        <Label htmlFor="brand-name">Tên thương hiệu</Label>
        <Input
          id="brand-name"
          name="name"
          placeholder="VD: Anker"
          required
          maxLength={100}
          defaultValue={brand?.name}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="brand-slug">Slug</Label>
        <Input
          id="brand-slug"
          name="slug"
          placeholder="anker"
          required
          maxLength={120}
          className="font-mono"
          defaultValue={brand?.slug}
        />
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={pending}
          onClick={() => router.push("/admin/brands")}
        >
          Hủy
        </Button>
        <Button type="submit" variant="primary" disabled={pending}>
          {pending ? "Đang lưu..." : brand ? "Lưu thay đổi" : "Tạo thương hiệu"}
        </Button>
      </div>
    </form>
  );
}
