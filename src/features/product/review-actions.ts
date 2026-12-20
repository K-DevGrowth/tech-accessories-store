"use server";

import { and, eq } from "drizzle-orm";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import z from "zod";
import { db } from "@/db/db";
import { reviews } from "@/db/schema/engagement";
import { orderItems, orders } from "@/db/schema/sales";
import { auth } from "@/lib/auth/auth";
import type { ActionResult } from "@/lib/action-result";

const ReviewInputSchema = z.object({
  productId: z.coerce.number().int().positive(),
  orderId: z.coerce.number().int().positive(),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().max(1000),
  slug: z.string().trim().min(1),
});

export async function submitProductReview(
  _previous: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return { success: false, error: "Vui lòng đăng nhập để đánh giá sản phẩm." };
  }

  try {
    const data = ReviewInputSchema.parse({
      productId: formData.get("productId"),
      orderId: formData.get("orderId"),
      rating: formData.get("rating"),
      comment: formData.get("comment") ?? "",
      slug: formData.get("slug"),
    });
    const [eligibleOrder] = await db
      .select({ id: orders.id })
      .from(orders)
      .innerJoin(orderItems, eq(orderItems.orderId, orders.id))
      .where(
        and(
          eq(orders.id, data.orderId),
          eq(orders.userId, session.user.id),
          eq(orders.status, "delivered"),
          eq(orderItems.productId, data.productId),
        ),
      )
      .limit(1);

    if (!eligibleOrder) {
      return {
        success: false,
        error: "Chỉ có thể đánh giá sản phẩm trong đơn đã giao của bạn.",
      };
    }

    await db.insert(reviews).values({
      userId: session.user.id,
      productId: data.productId,
      orderId: data.orderId,
      rating: data.rating,
      comment: data.comment || null,
    });
    revalidatePath(`/products/${data.slug}`);
    return { success: true };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      error: "Không thể lưu đánh giá. Hãy kiểm tra đơn hàng và thử lại.",
    };
  }
}
