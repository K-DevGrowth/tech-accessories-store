"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { deleteCategory } from "../category-actions";
import type { ActionResult } from "@/lib/action-result";
import { useActionState, useState } from "react";
import type { Category } from "@/db/schema";

type DeleteCategoryDialogProps = Pick<Category, "id" | "name">;

export function DeleteCategoryDialog({ id, name }: DeleteCategoryDialogProps) {
  const [open, setOpen] = useState(false);

  const [state, formAction, isPending] = useActionState<ActionResult | null>(
    () => deleteCategory(id),
    null,
  );

  const error = state && !state.success ? state.error : null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button type="button" variant="destructive">
            Xóa
          </Button>
        }
      ></DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Xóa danh mục</DialogTitle>
          <DialogDescription>
            Bạn chắc chắn muốn xóa &quot;{name}&quot;? Thao tác này không thể
            hoàn tác.
          </DialogDescription>
        </DialogHeader>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <form action={formAction}>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => setOpen(false)}
            >
              Hủy
            </Button>
            <Button type="submit" variant="destructive" disabled={isPending}>
              {isPending ? "Đang xóa..." : "Xóa"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
