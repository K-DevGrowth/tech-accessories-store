"use server";

import { db } from "@/db/db";
import { productImages, products, productVariants } from "@/db/schema";
import { getActionError, type ActionResult } from "@/lib/action-result";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import z from "zod";

const ProductSchema = z.object({
  slug: z.string().trim().min(1),
  name: z.string().trim().min(1),
  description: z.string().trim(),
  categoryId: z.coerce.number().int().positive(),
  brandId: z.coerce.number().int().positive(),
  isActive: z.boolean(),
});

const VariantSchema = z.object({
  sku: z.string().trim().min(1),
  price: z.coerce.number().int().positive(),
  stock: z.coerce.number().int().min(0),
  attributes: z
    .string()
    .transform((input, ctx) => {
      try {
        return input.trim() !== "" ? JSON.parse(input) : {};
      } catch {
        ctx.addIssue("Thuộc tính phải là JSON hợp lệ");
        return z.NEVER;
      }
    })
    .pipe(z.record(z.string(), z.string())),
  isActive: z.boolean(),
  imageUrl: z
    .string()
    .trim()
    .transform((input) => (input.trim() !== "" ? input : null)),
});

const ImageSchema = z.object({
  url: z.string().trim().min(1),
  alt: z.string().transform((input) => (input.trim() !== "" ? input : null)),
  sortOrder: z.coerce.number().int().min(0),
});

function normalizeName(s: string) {
  // Remove Vietnamese accents so names can be searched consistently.
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // xóa dấu
    .toLowerCase()
    .replace(/đ/g, "d")
    .trim();
}

export async function createProduct(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  try {
    const data = ProductSchema.parse({
      slug: formData.get("slug"),
      name: formData.get("name"),
      description: formData.get("description"),
      categoryId: formData.get("categoryId"),
      brandId: formData.get("brandId"),
      isActive: formData.get("isActive") === "on", // checkbox: "on" hoặc null
    });

    const variants = z
      .array(VariantSchema)
      .min(1)
      .parse(JSON.parse(formData.get("variants") as string));

    const images = z
      .array(ImageSchema)
      .parse(JSON.parse(formData.get("images") as string));

    const prices = variants.filter((v) => v.isActive).map((v) => v.price);
    const minPrice = prices.length > 0 ? Math.min(...prices) : 0;

    await db.transaction(async (tx) => {
      const [product] = await tx
        .insert(products)
        .values({
          ...data,
          nameNormalized: normalizeName(data.name),
          minPrice,
        })
        .returning({ id: products.id });

      await tx
        .insert(productVariants)
        .values(variants.map((v) => ({ ...v, productId: product.id })));

      if (images.length > 0) {
        await tx
          .insert(productImages)
          .values(images.map((i) => ({ ...i, productId: product.id })));
      }
    });
  } catch (e) {
    console.error(e);
    return {
      success: false,
      error: getActionError(
        e,
        "Không lưu được (kiểm tra slug/SKU có bị trùng không)",
      ),
    };
  }

  revalidatePath("/admin/products");
  redirect("/admin/products");
  return { success: true };
}
