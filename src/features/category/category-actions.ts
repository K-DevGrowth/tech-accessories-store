"use server";

import z from "zod";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db/db";
import { categories } from "@/db/schema";
import { getActionError, type ActionResult } from "@/lib/action-result";

const CreateCategorySchema = z.object({
  slug: z.string().trim().min(1),
  name: z.string().trim().min(1),
  sortOrder: z.coerce.number().int().min(0),
});

export async function createCategory(
  formData: FormData,
): Promise<ActionResult> {
  try {
    const { slug, name, sortOrder } = CreateCategorySchema.parse({
      slug: formData.get("slug"),
      name: formData.get("name"),
      sortOrder: formData.get("sortOrder"),
    });

    await db.insert(categories).values({ slug, name, sortOrder });
    revalidatePath("/admin/catalog");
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
  try {
    const {
      id: categoryId,
      name,
      slug,
      sortOrder,
    } = UpdateCategorySchema.parse({
      id,
      name: formData.get("name"),
      slug: formData.get("slug"),
      sortOrder: formData.get("sortOrder"),
    });

    await db
      .update(categories)
      .set({ name, slug, sortOrder })
      .where(eq(categories.id, categoryId));

    revalidatePath("/admin/catalog");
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
    revalidatePath("/admin/catalog");
    return { success: true };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      error: getActionError(error, "Không thể xóa danh mục."),
    };
  }
}
