"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Brand } from "@/db/schema/catalog";
import { saveBrand } from "../brand-actions";

export function BrandFormDialog({
  brand,
}: {
  brand?: Pick<Brand, "id" | "name" | "slug">;
}) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(formData: FormData) {
    setPending(true);
    setError(null);
    const result = await saveBrand(formData, brand?.id);
    setPending(false);
    if (!result.success) {
      setError(result.error);
      return;
    }
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={<Button>{brand ? "Sửa" : "Thêm thương hiệu"}</Button>}
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {brand ? "Cập nhật thương hiệu" : "Thêm thương hiệu"}
          </DialogTitle>
        </DialogHeader>
        <form action={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor={`brand-name-${brand?.id ?? "new"}`}>
              Tên thương hiệu
            </Label>
            <Input
              id={`brand-name-${brand?.id ?? "new"}`}
              name="name"
              required
              defaultValue={brand?.name}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor={`brand-slug-${brand?.id ?? "new"}`}>Slug</Label>
            <Input
              id={`brand-slug-${brand?.id ?? "new"}`}
              name="slug"
              required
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
              onClick={() => setOpen(false)}
            >
              Hủy
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Đang lưu..." : "Lưu"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
