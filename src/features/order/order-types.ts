import type { orders } from "@/db/schema/sales";

export type OrderStatus = (typeof orders.$inferSelect)["status"];
export type PaymentMethod = (typeof orders.$inferSelect)["paymentMethod"];
export type PaymentStatus = (typeof orders.$inferSelect)["paymentStatus"];

export interface OrderItemRecord {
  productId: number;
  variantId: number;
  productSlug: string;
  productName: string;
  variantLabel: string;
  sku: string;
  imageUrl: string | null;
  unitPrice: number;
  quantity: number;
}

export interface OrderStatusEventRecord {
  fromStatus: OrderStatus | null;
  toStatus: OrderStatus;
  note?: string;
  createdAt: string;
}

export interface OrderRecord {
  id: number;
  code: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  subtotal: number;
  shippingFee: number;
  total: number;
  recipientName: string;
  phone: string;
  province: string;
  addressLine: string;
  note?: string;
  createdAt: string;
  items: OrderItemRecord[];
  events: OrderStatusEventRecord[];
}
