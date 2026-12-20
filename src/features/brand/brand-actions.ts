"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import z from "zod";
import { db } from "@/db/db";
import { brands } from "@/db/schema/catalog";
import type { ActionResult } from "@/lib/action-result";
import { getCurrentAdminId } from "@/lib/auth/admin-access";

const BrandSchema = z.object({
  name: z.string().trim().min(1).max(100),
  slug: z.string().trim().min(1).max(120),
});

function unauthorized(): ActionResult {
  return { success: false, error: "Bạn không có quyền thực hiện thao tác này." };
}

export async function saveBrand(
  formData: FormData,
  id?: number,
): Promise<ActionResult> {
  if (!(await getCurrentAdminId())) return unauthorized();
  try {
    const data = BrandSchema.parse({
      name: formData.get("name"),
      slug: formData.get("slug"),
    });
    if (id === undefined) {
      await db.insert(brands).values(data);
    } else {
      const brandId = z.number().int().positive().parse(id);
      await db.update(brands).set(data).where(eq(brands.id, brandId));
    }
    revalidatePath("/admin/brands");
    revalidatePath("/admin/products");
    return { success: true };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      error: "Không thể lưu thương hiệu. Hãy kiểm tra tên và slug có bị trùng không.",
    };
  }
}

export async function deleteBrand(id: number): Promise<ActionResult> {
  if (!(await getCurrentAdminId())) return unauthorized();
  try {
    const brandId = z.number().int().positive().parse(id);
    const inUse = await db.query.products.findFirst({
      where: { brandId },
      columns: { id: true },
    });
    if (inUse) {
      return {
        success: false,
        error: "Thương hiệu còn sản phẩm, hãy chuyển sản phẩm sang thương hiệu khác trước.",
      };
    }
    await db.delete(brands).where(eq(brands.id, brandId));
    revalidatePath("/admin/brands");
    return { success: true };
  } catch (error) {
    console.error(error);
    return { success: false, error: "Không thể xóa thương hiệu." };
  }
}