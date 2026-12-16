"use client";

import { useCallback, useSyncExternalStore } from "react";
import { canTransition } from "@/db/schema/rules";
import type { orders } from "@/db/schema/sales";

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

let cachedRawOrders: string | null = null;
let cachedParsedOrders: OrderRecord[] = EMPTY_ORDERS;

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

function readStoredOrders(): OrderRecord[] {
  if (typeof window === "undefined") return EMPTY_ORDERS;
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return EMPTY_ORDERS;
    if (raw === cachedRawOrders) return cachedParsedOrders;
    cachedRawOrders = raw;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      cachedParsedOrders = EMPTY_ORDERS;
      return EMPTY_ORDERS;
    }
    cachedParsedOrders = normalizeOrders(parsed as OrderRecord[]);
    return cachedParsedOrders;
  } catch {
    return EMPTY_ORDERS;
  }
}

function writeStoredOrders(nextOrders: OrderRecord[]) {
  if (typeof window === "undefined") return;
  const serialized = JSON.stringify(nextOrders);
  cachedRawOrders = serialized;
  cachedParsedOrders = nextOrders;
  window.localStorage.setItem(ORDERS_STORAGE_KEY, serialized);
  window.dispatchEvent(new Event(ORDERS_EVENT));
}

function subscribeOrders(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const handleStorage = (event: StorageEvent) => {
    if (event.key === ORDERS_STORAGE_KEY) callback();
  };
  window.addEventListener(ORDERS_EVENT, callback);
  window.addEventListener("storage", handleStorage);
  return () => {
    window.removeEventListener(ORDERS_EVENT, callback);
    window.removeEventListener("storage", handleStorage);
  };
}

function getServerSnapshot(): OrderRecord[] {
  return EMPTY_ORDERS;
}

export function useOrders() {
  const orderList = useSyncExternalStore(
    subscribeOrders,
    readStoredOrders,
    getServerSnapshot,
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
