"use client";

import { useCallback, useSyncExternalStore } from "react";
import { canTransition } from "@/db/schema/rules";
import type { orders } from "@/db/schema/sales";
import { createLocalStorageStore } from "@/lib/local-storage-store";

export type OrderStatus = (typeof orders.$inferSelect)["status"];
export type PaymentMethod = (typeof orders.$inferSelect)["paymentMethod"];
export type PaymentStatus = (typeof orders.$inferSelect)["paymentStatus"];

export interface OrderItemRecord {
  variantId: number;
  productName: string;
  variantLabel: string;
  sku: string;
  imageUrl?: string | null;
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

const ORDERS_STORAGE_KEY = "techgear_orders_v1";
const ORDERS_EVENT = "techgear:orders-updated";
const EMPTY_ORDERS: OrderRecord[] = [];

function normalizeOrders(list: OrderRecord[]): OrderRecord[] {
  return list.map((order) => ({
    ...order,
    events:
      Array.isArray(order.events) && order.events.length > 0
        ? order.events
        : [
            {
              fromStatus: null,
              toStatus: order.status,
              createdAt: order.createdAt,
            },
          ],
  }));
}

const ordersStore = createLocalStorageStore({
  key: ORDERS_STORAGE_KEY,
  eventName: ORDERS_EVENT,
  emptyValue: EMPTY_ORDERS,
  parse: (value) =>
    Array.isArray(value)
      ? normalizeOrders(value as OrderRecord[])
      : EMPTY_ORDERS,
});

const readStoredOrders = ordersStore.read;
const writeStoredOrders = ordersStore.write;

export function useOrders() {
  const orderList = useSyncExternalStore(
    ordersStore.subscribe,
    readStoredOrders,
    ordersStore.getServerSnapshot,
  );

  const addOrder = useCallback((order: OrderRecord) => {
    const current = readStoredOrders();
    writeStoredOrders([order, ...current]);
  }, []);

  const cancelOrder = useCallback((code: string, reason?: string) => {
    const current = readStoredOrders();
    const target = current.find((order) => order.code === code);
    if (!target || !canTransition(target.status, "cancelled", "customer")) {
      return false;
    }

    const nowIso = new Date().toISOString();
    const next = current.map((order) =>
      order.code === code
        ? {
            ...order,
            status: "cancelled" as const,
            events: [
              ...order.events,
              {
                fromStatus: order.status,
                toStatus: "cancelled" as const,
                note: reason?.trim() || "Khách hàng hủy đơn",
                createdAt: nowIso,
              },
            ],
          }
        : order,
    );

    writeStoredOrders(next);
    return true;
  }, []);

  return {
    orders: orderList,
    addOrder,
    cancelOrder,
  };
}
