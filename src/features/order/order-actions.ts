"use server";

import { randomUUID } from "node:crypto";
import { and, eq, gte, inArray, ne, sql } from "drizzle-orm";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import z from "zod";
import { db } from "@/db/db";
import {
  cartItems,
  orderItems,
  orderStatusEvents,
  orders,
} from "@/db/schema/sales";
import { canTransition, calcShippingFee } from "@/db/schema/rules";
import { productImages, productVariants, products } from "@/db/schema/catalog";
import { auth } from "@/lib/auth/auth";
import { getCurrentAdminId } from "@/lib/auth/admin-access";
import type { ActionResult } from "@/lib/action-result";
import { VIETNAM_PROVINCES } from "@/lib/vietnam-provinces";
import type {
  OrderRecord,
  OrderStatus,
  OrderStatusEventRecord,
  PaymentStatus,
} from "./order-types";

const CheckoutInputSchema = z.object({
  paymentMethod: z.enum(["cod", "online"]),
  recipientName: z.string().trim().min(1).max(100),
  phone: z.string().regex(/^\d{10}$/, "Số điện thoại phải gồm đúng 10 chữ số."),
  province: z.enum(VIETNAM_PROVINCES),
  addressLine: z.string().trim().min(1).max(300),
  note: z.string().trim().max(500).optional(),
});

const OrderCodeSchema = z.string().trim().min(6).max(40);
const AdminStatusSchema = z.enum([
  "confirmed",
  "shipping",
  "delivered",
  "cancelled",
]);

type OrderTransitionData = {
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  event: OrderStatusEventRecord;
};

class OrderActionError extends Error {}

function getOrderActionError(error: unknown, fallback: string): string {
  if (error instanceof z.ZodError) return z.prettifyError(error);
  if (error instanceof OrderActionError) return error.message;
  console.error(error);
  return fallback;
}

function revalidateOrderViews() {
  revalidatePath("/orders");
  revalidatePath("/admin/orders");
  revalidatePath("/admin");
  revalidatePath("/products");
}

export async function createOrder(
  input: unknown,
): Promise<ActionResult<OrderRecord>> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return { success: false, error: "Vui lòng đăng nhập để đặt hàng." };
  }

  try {
    const data = CheckoutInputSchema.parse(input);

    const order = await db.transaction(async (tx) => {
      await tx.execute(
        sql`select ${cartItems.variantId} from ${cartItems} where ${cartItems.userId} = ${session.user.id} for update`,
      );
      const cartRows = await tx
        .select({
          variantId: cartItems.variantId,
          quantity: cartItems.quantity,
        })
        .from(cartItems)
        .where(eq(cartItems.userId, session.user.id));
      if (cartRows.length === 0) {
        throw new OrderActionError("Giỏ hàng đang trống.");
      }

      const variantIds = cartRows.map((item) => item.variantId);
      const variantRows = await tx
        .select({
          id: productVariants.id,
          productId: products.id,
          productName: products.name,
          productSlug: products.slug,
          productActive: products.isActive,
          sku: productVariants.sku,
          attributes: productVariants.attributes,
          price: productVariants.price,
          stock: productVariants.stock,
          variantActive: productVariants.isActive,
          imageUrl: productVariants.imageUrl,
        })
        .from(productVariants)
        .innerJoin(products, eq(productVariants.productId, products.id))
        .where(inArray(productVariants.id, variantIds));

      if (variantRows.length !== variantIds.length) {
        throw new OrderActionError("Một sản phẩm trong giỏ không còn tồn tại.");
      }

      const productIds = [
        ...new Set(variantRows.map((item) => item.productId)),
      ];
      const imageRows = await tx
        .select({
          productId: productImages.productId,
          url: productImages.url,
          sortOrder: productImages.sortOrder,
        })
        .from(productImages)
        .where(inArray(productImages.productId, productIds))
        .orderBy(productImages.sortOrder);
      const imageByProduct = new Map<number, string>();
      for (const image of imageRows) {
        if (!imageByProduct.has(image.productId)) {
          imageByProduct.set(image.productId, image.url);
        }
      }

      const variantsById = new Map(variantRows.map((item) => [item.id, item]));
      const snapshotItems = cartRows.map((requested) => {
        const variant = variantsById.get(requested.variantId);
        if (!variant || !variant.productActive || !variant.variantActive) {
          throw new OrderActionError(
            "Một sản phẩm trong giỏ đã ngừng bán. Hãy cập nhật giỏ hàng.",
          );
        }
        if (variant.stock < requested.quantity) {
          throw new OrderActionError(
            `${variant.productName} chỉ còn ${variant.stock} sản phẩm.`,
          );
        }

        const variantLabel =
          Object.values(variant.attributes).filter(Boolean).join(" · ") ||
          variant.sku;

        return {
          productId: variant.productId,
          productSlug: variant.productSlug,
          variantId: variant.id,
          productName: variant.productName,
          variantLabel,
          sku: variant.sku,
          imageUrl:
            variant.imageUrl ?? imageByProduct.get(variant.productId) ?? null,
          unitPrice: variant.price,
          quantity: requested.quantity,
        };
      });

      const subtotal = snapshotItems.reduce(
        (sum, item) => sum + item.unitPrice * item.quantity,
        0,
      );
      if (!Number.isSafeInteger(subtotal) || subtotal > 2_147_483_647) {
        throw new OrderActionError("Tổng tiền đơn hàng vượt giới hạn.");
      }

      for (const item of snapshotItems) {
        const [updatedVariant] = await tx
          .update(productVariants)
          .set({ stock: sql`${productVariants.stock} - ${item.quantity}` })
          .where(
            and(
              eq(productVariants.id, item.variantId),
              eq(productVariants.isActive, true),
              gte(productVariants.stock, item.quantity),
              sql`exists (
                select 1 from ${products}
                where ${products.id} = ${productVariants.productId}
                  and ${products.isActive} = true
              )`,
            ),
          )
          .returning({ id: productVariants.id });

        if (!updatedVariant) {
          throw new OrderActionError(
            `${item.productName} vừa thay đổi tồn kho. Hãy kiểm tra lại giỏ hàng.`,
          );
        }
      }

      const shippingFee = calcShippingFee(subtotal);
      const total = subtotal + shippingFee;
      if (!Number.isSafeInteger(total) || total > 2_147_483_647) {
        throw new OrderActionError("Tổng tiền đơn hàng vượt giới hạn.");
      }
      const code = `TG-${randomUUID().replace(/-/g, "").slice(0, 12).toUpperCase()}`;
      const [createdOrder] = await tx
        .insert(orders)
        .values({
          code,
          userId: session.user.id,
          status: "pending",
          paymentMethod: data.paymentMethod,
          paymentStatus: "unpaid",
          subtotal,
          shippingFee,
          total,
          recipientName: data.recipientName,
          phone: data.phone,
          province: data.province,
          addressLine: data.addressLine,
          note: data.note || null,
        })
        .returning({
          id: orders.id,
          code: orders.code,
          status: orders.status,
          paymentMethod: orders.paymentMethod,
          paymentStatus: orders.paymentStatus,
          subtotal: orders.subtotal,
          shippingFee: orders.shippingFee,
          total: orders.total,
          recipientName: orders.recipientName,
          phone: orders.phone,
          province: orders.province,
          addressLine: orders.addressLine,
          note: orders.note,
          createdAt: orders.createdAt,
        });

      await tx.insert(orderItems).values(
        snapshotItems.map((item) => ({
          ...item,
          orderId: createdOrder.id,
        })),
      );
      await tx.insert(orderStatusEvents).values({
        orderId: createdOrder.id,
        fromStatus: null,
        toStatus: "pending",
        actorId: session.user.id,
        note: "Đơn hàng được tạo.",
      });
      await tx.delete(cartItems).where(eq(cartItems.userId, session.user.id));

      return {
        ...createdOrder,
        note: createdOrder.note ?? undefined,
        createdAt: createdOrder.createdAt.toISOString(),
        items: snapshotItems,
        events: [
          {
            fromStatus: null,
            toStatus: "pending" as const,
            note: "Đơn hàng được tạo.",
            createdAt: new Date().toISOString(),
          },
        ],
      };
    });

    revalidateOrderViews();
    return { success: true, data: order };
  } catch (error) {
    return {
      success: false,
      error: getOrderActionError(
        error,
        "Không thể tạo đơn hàng. Vui lòng thử lại.",
      ),
    };
  }
}

async function transitionOrder(
  code: string,
  toStatus: OrderStatus,
  actor: "customer" | "admin",
  actorId: string,
  ownerId?: string,
  note?: string,
): Promise<ActionResult<OrderTransitionData>> {
  const [current] = await db
    .select()
    .from(orders)
    .where(
      ownerId
        ? and(eq(orders.code, code), eq(orders.userId, ownerId))
        : eq(orders.code, code),
    )
    .limit(1);

  if (!current) {
    return { success: false, error: "Không tìm thấy đơn hàng." };
  }
  if (!canTransition(current.status, toStatus, actor)) {
    return {
      success: false,
      error: "Không thể chuyển đơn hàng sang trạng thái này.",
    };
  }
  if (toStatus === "cancelled" && current.paymentStatus === "paid") {
    return {
      success: false,
      error: "Đơn hàng đã thanh toán; cần hoàn tiền trước khi hủy.",
    };
  }

  const result = await db.transaction(async (tx) => {
    const shouldMarkCodPaid =
      actor === "admin" &&
      toStatus === "delivered" &&
      current.paymentMethod === "cod" &&
      current.paymentStatus === "unpaid";
    const updateValues = shouldMarkCodPaid
      ? { status: toStatus, paymentStatus: "paid" as const }
      : { status: toStatus };
    const updateConditions = [
      eq(orders.id, current.id),
      eq(orders.status, current.status),
      ...(toStatus === "cancelled" ? [ne(orders.paymentStatus, "paid")] : []),
    ];
    const [updated] = await tx
      .update(orders)
      .set(updateValues)
      .where(and(...updateConditions))
      .returning({
        id: orders.id,
        paymentStatus: orders.paymentStatus,
      });

    if (!updated) {
      return {
        success: false as const,
        error: "Đơn hàng vừa được cập nhật ở nơi khác. Hãy tải lại trang.",
      };
    }

    if (toStatus === "cancelled") {
      const items = await tx
        .select({
          variantId: orderItems.variantId,
          quantity: orderItems.quantity,
        })
        .from(orderItems)
        .where(eq(orderItems.orderId, current.id));

      for (const item of items) {
        await tx
          .update(productVariants)
          .set({ stock: sql`${productVariants.stock} + ${item.quantity}` })
          .where(eq(productVariants.id, item.variantId));
      }
    }

    const [event] = await tx
      .insert(orderStatusEvents)
      .values({
        orderId: current.id,
        fromStatus: current.status,
        toStatus,
        actorId,
        note: note?.trim() || null,
      })
      .returning();

    return {
      success: true as const,
      data: {
        status: toStatus,
        paymentStatus: updated.paymentStatus,
        event: {
          fromStatus: event.fromStatus,
          toStatus: event.toStatus,
          note: event.note ?? undefined,
          createdAt: event.createdAt.toISOString(),
        },
      },
    };
  });

  if (result.success) revalidateOrderViews();
  return result;
}

export async function cancelCustomerOrder(
  input: unknown,
): Promise<ActionResult<OrderTransitionData>> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return { success: false, error: "Vui lòng đăng nhập lại." };
  }

  try {
    const code = OrderCodeSchema.parse(input);
    return await transitionOrder(
      code,
      "cancelled",
      "customer",
      session.user.id,
      session.user.id,
      "Khách hàng hủy đơn.",
    );
  } catch (error) {
    return {
      success: false,
      error: getOrderActionError(error, "Không thể hủy đơn hàng."),
    };
  }
}

export async function updateAdminOrderStatus(
  codeInput: unknown,
  statusInput: unknown,
  noteInput?: unknown,
): Promise<ActionResult<OrderTransitionData>> {
  const adminId = await getCurrentAdminId();
  if (!adminId) {
    return {
      success: false,
      error: "Bạn không có quyền thực hiện thao tác này.",
    };
  }

  try {
    const code = OrderCodeSchema.parse(codeInput);
    const status = AdminStatusSchema.parse(statusInput);
    const note = z.string().trim().max(500).optional().parse(noteInput);
    const result = await transitionOrder(
      code,
      status,
      "admin",
      adminId,
      undefined,
      note,
    );
    return result;
  } catch (error) {
    return {
      success: false,
      error: getOrderActionError(error, "Không thể cập nhật đơn hàng."),
    };
  }
}

export async function markCodOrderPaid(
  codeInput: unknown,
): Promise<ActionResult> {
  const adminId = await getCurrentAdminId();
  if (!adminId) {
    return {
      success: false,
      error: "Bạn không có quyền thực hiện thao tác này.",
    };
  }

  try {
    const code = OrderCodeSchema.parse(codeInput);
    const [updatedOrder] = await db
      .update(orders)
      .set({ paymentStatus: "paid" })
      .where(
        and(
          eq(orders.code, code),
          eq(orders.paymentMethod, "cod"),
          eq(orders.paymentStatus, "unpaid"),
          eq(orders.status, "delivered"),
        ),
      )
      .returning({ id: orders.id });

    if (!updatedOrder) {
      return {
        success: false,
        error: "Đơn COD chưa thanh toán hoặc đã được cập nhật.",
      };
    }

    revalidateOrderViews();
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: getOrderActionError(
        error,
        "Không thể cập nhật trạng thái thanh toán.",
      ),
    };
  }
}

export async function markOnlineOrderPaid(
  codeInput: unknown,
): Promise<ActionResult> {
  const adminId = await getCurrentAdminId();
  if (!adminId) {
    return {
      success: false,
      error: "Bạn không có quyền thực hiện thao tác này.",
    };
  }

  try {
    const code = OrderCodeSchema.parse(codeInput);
    const [updatedOrder] = await db
      .update(orders)
      .set({ paymentStatus: "paid" })
      .where(
        and(
          eq(orders.code, code),
          eq(orders.paymentMethod, "online"),
          eq(orders.paymentStatus, "unpaid"),
          ne(orders.status, "cancelled"),
        ),
      )
      .returning({ id: orders.id });

    if (!updatedOrder) {
      return {
        success: false,
        error:
          "Không tìm thấy đơn chuyển khoản chưa thanh toán hoặc đơn đã bị hủy.",
      };
    }

    revalidateOrderViews();
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: getOrderActionError(error, "Không thể xác nhận thanh toán."),
    };
  }
}
