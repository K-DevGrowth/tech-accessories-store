"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useActionState, useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";
import { updateCategory } from "../category-actions";
import type { ActionResult } from "@/lib/action-result";
import type { Category } from "@/db/schema";

type UpdateCatagoryProps = Pick<Category, "name" | "slug" | "sortOrder" | "id">;

export function UpdateCategoryDialog({
  name,
  slug,
  sortOrder,
  id,
}: UpdateCatagoryProps) {
  const [open, setOpen] = useState(false);
  const [state, formAction, isPending] = useActionState<
    ActionResult | null,
    FormData
  >(async (_prev, formData) => {
    const result = await updateCategory(formData, id);

    if (result.success) setOpen(false);

    return result;
  }, null);

  const error = state && !state.success ? state.error : null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button>Sửa</Button>}></DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Cập nhật danh mục</DialogTitle>
        </DialogHeader>

        <form action={formAction} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Tên danh mục</Label>
            <Input id="name" name="name" required defaultValue={name} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="slug">Slug</Label>
            <Input id="slug" name="slug" required defaultValue={slug} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="sortOrder">Thứ tự</Label>
            <Input id="sortOrder" name="sortOrder" defaultValue={sortOrder} />
          </div>

          {error && <div className="text-sm text-red-600">{error}</div>}

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => setOpen(false)}
            >
              Hủy
            </Button>
            <Button type="submit" variant="primary" disabled={isPending}>
              {isPending ? <Loader2 className="animate-spin" /> : "Lưu"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
