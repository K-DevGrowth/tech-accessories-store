"use server";

import z from "zod";
import { eq, max } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db/db";
import { categories } from "@/db/schema";
import { getActionError, type ActionResult } from "@/lib/action-result";
import { getCurrentAdminId } from "@/lib/auth/admin-access";

const CreateCategorySchema = z.object({
  slug: z.string().trim().min(1),
  name: z.string().trim().min(1),
});

export async function createCategory(
  formData: FormData,
): Promise<ActionResult> {
  if (!(await getCurrentAdminId())) {
    return { success: false, error: "Bạn không có quyền thực hiện thao tác này." };
  }

  try {
    const { slug, name } = CreateCategorySchema.parse({
      slug: formData.get("slug"),
      name: formData.get("name"),
    });

    await db.transaction(async (tx) => {
      const [lastCategory] = await tx
        .select({ sortOrder: max(categories.sortOrder) })
        .from(categories);
      const sortOrder = (lastCategory.sortOrder ?? -1) + 1;
      await tx.insert(categories).values({ slug, name, sortOrder });
    });
    revalidatePath("/admin/categories");
    revalidatePath("/products");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      error: getActionError(error, "Không thể thêm danh mục."),
    };
  }
}

const UpdateCategorySchema = CreateCategorySchema.extend({
  id: z.number().int().positive(),
});

export async function updateCategory(
  formData: FormData,
  id: number,
): Promise<ActionResult> {
  if (!(await getCurrentAdminId())) {
    return { success: false, error: "Bạn không có quyền thực hiện thao tác này." };
  }

  try {
    const { id: categoryId, name, slug } = UpdateCategorySchema.parse({
      id,
      name: formData.get("name"),
      slug: formData.get("slug"),
    });

    await db
      .update(categories)
      .set({ name, slug })
      .where(eq(categories.id, categoryId));

    revalidatePath("/admin/categories");
    revalidatePath("/products");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      error: getActionError(error, "Không thể cập nhật danh mục."),
    };
  }
}

export async function deleteCategory(id: number): Promise<ActionResult> {
  if (!(await getCurrentAdminId())) {
    return { success: false, error: "Bạn không có quyền thực hiện thao tác này." };
  }

  try {
    const categoryId = z.number().int().positive().parse(id);

    const inUse = await db.query.products.findFirst({
      where: { categoryId },
      columns: { id: true },
    });

    if (inUse) {
      return {
        success: false,
        error: "Danh mục còn sản phẩm, hãy chuyển hoặc xóa sản phẩm trước.",
      };
    }

    await db.delete(categories).where(eq(categories.id, categoryId));
    revalidatePath("/admin/categories");
    revalidatePath("/products");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      error: getActionError(error, "Không thể xóa danh mục."),
    };
  }
}
