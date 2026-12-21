import { and, asc, desc, eq, getTableColumns, inArray } from "drizzle-orm";
import { db } from "@/db/db";
import { products } from "@/db/schema/catalog";
import { orderItems, orderStatusEvents, orders } from "@/db/schema/sales";
import type { OrderRecord } from "./order-types";

async function attachOrderDetails(
  orderRows: (typeof orders.$inferSelect)[],
): Promise<OrderRecord[]> {
  if (orderRows.length === 0) return [];

  const orderIds = orderRows.map((order) => order.id);
  const [items, events] = await Promise.all([
    db
      .select({ ...getTableColumns(orderItems), productSlug: products.slug })
      .from(orderItems)
      .innerJoin(products, eq(products.id, orderItems.productId))
      .where(inArray(orderItems.orderId, orderIds))
      .orderBy(asc(orderItems.id)),
    db
      .select()
      .from(orderStatusEvents)
      .where(inArray(orderStatusEvents.orderId, orderIds))
      .orderBy(asc(orderStatusEvents.createdAt), asc(orderStatusEvents.id)),
  ]);
  const itemsByOrder = new Map<number, typeof items>();
  const eventsByOrder = new Map<number, typeof events>();

  for (const item of items) {
    const list = itemsByOrder.get(item.orderId) ?? [];
    list.push(item);
    itemsByOrder.set(item.orderId, list);
  }
  for (const event of events) {
    const list = eventsByOrder.get(event.orderId) ?? [];
    list.push(event);
    eventsByOrder.set(event.orderId, list);
  }

  return orderRows.map((order) => ({
    id: order.id,
    code: order.code,
    status: order.status,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    subtotal: order.subtotal,
    shippingFee: order.shippingFee,
    total: order.total,
    recipientName: order.recipientName,
    phone: order.phone,
    province: order.province,
    addressLine: order.addressLine,
    note: order.note ?? undefined,
    createdAt: order.createdAt.toISOString(),
    items: (itemsByOrder.get(order.id) ?? []).map((item) => ({
      productId: item.productId,
      variantId: item.variantId,
      productSlug: item.productSlug,
      productName: item.productName,
      variantLabel: item.variantLabel,
      sku: item.sku,
      imageUrl: item.imageUrl,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
    })),
    events: (eventsByOrder.get(order.id) ?? []).map((event) => ({
      fromStatus: event.fromStatus,
      toStatus: event.toStatus,
      note: event.note ?? undefined,
      createdAt: event.createdAt.toISOString(),
    })),
  }));
}

export async function getUserOrders(userId: string): Promise<OrderRecord[]> {
  const orderRows = await db
    .select()
    .from(orders)
    .where(eq(orders.userId, userId))
    .orderBy(desc(orders.createdAt));

  return attachOrderDetails(orderRows);
}

export async function getUserOrderByCode(
  userId: string,
  code: string,
): Promise<OrderRecord | null> {
  const [order] = await db
    .select()
    .from(orders)
    .where(and(eq(orders.userId, userId), eq(orders.code, code)))
    .limit(1);

  if (!order) return null;
  const [result] = await attachOrderDetails([order]);
  return result ?? null;
}

export async function getAdminOrders(): Promise<OrderRecord[]> {
  const orderRows = await db
    .select()
    .from(orders)
    .orderBy(desc(orders.createdAt))
    .limit(200);

  return attachOrderDetails(orderRows);
}

export async function getAdminOrderByCode(
  code: string,
): Promise<OrderRecord | null> {
  const [order] = await db
    .select()
    .from(orders)
    .where(eq(orders.code, code))
    .limit(1);

  if (!order) return null;
  const [result] = await attachOrderDetails([order]);
  return result ?? null;
}
