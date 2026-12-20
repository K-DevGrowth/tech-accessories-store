"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Category } from "@/db/schema/catalog";
import type { ActionResult } from "@/lib/action-result";
import { createCategory, updateCategory } from "../category-actions";

export function CategoryForm({
  category,
}: {
  category?: Pick<Category, "id" | "name" | "slug">;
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
      const result: ActionResult = category
        ? await updateCategory(formData, category.id)
        : await createCategory(formData);
      if (!result.success) {
        setError(result.error);
        return;
      }
      router.push("/admin/categories");
      router.refresh();
    } catch (submitError) {
      console.error(submitError);
      setError("Không thể lưu danh mục. Vui lòng thử lại.");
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
        <Label htmlFor="category-name">Tên danh mục</Label>
        <Input
          id="category-name"
          name="name"
          placeholder="VD: Điện thoại"
          required
          maxLength={100}
          defaultValue={category?.name}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="category-slug">Slug</Label>
        <Input
          id="category-slug"
          name="slug"
          placeholder="dien-thoai"
          required
          maxLength={120}
          className="font-mono"
          defaultValue={category?.slug}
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
          onClick={() => router.push("/admin/categories")}
        >
          Hủy
        </Button>
        <Button type="submit" variant="primary" disabled={pending}>
          {pending ? "Đang lưu..." : category ? "Lưu thay đổi" : "Tạo danh mục"}
        </Button>
      </div>
    </form>
  );
}
