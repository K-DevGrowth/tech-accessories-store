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

const SAMPLE_ORDERS: OrderRecord[] = [
  {
    code: "DH-942180",
    status: "shipping",
    paymentMethod: "cod",
    paymentStatus: "unpaid",
    subtotal: 1490000,
    shippingFee: 0,
    total: 1490000,
    recipientName: "Nguyễn Minh Tuấn",
    phone: "0901234567",
    province: "TP. Hồ Chí Minh",
    addressLine: "120 Nguyễn Thị Minh Khai, Quận 3",
    createdAt: "2026-02-26T09:15:00.000Z",
    items: [
      {
        variantId: 101,
        productName: "Củ sạc GaN6 Pro 140W 4 Cổng",
        variantLabel: "140W PD 3.1 · Đen",
        sku: "TG-GAN140-BLK",
        imageUrl:
          "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=800&q=80",
        unitPrice: 1490000,
        quantity: 1,
      },
    ],
    events: [
      {
        fromStatus: null,
        toStatus: "pending",
        note: "Đơn hàng được tạo",
        createdAt: "2026-02-26T09:15:00.000Z",
      },
      {
        fromStatus: "pending",
        toStatus: "confirmed",
        note: "Cửa hàng đã xác nhận và đóng gói",
        createdAt: "2026-02-26T10:00:00.000Z",
      },
      {
        fromStatus: "confirmed",
        toStatus: "shipping",
        note: "Đã bàn giao cho đơn vị vận chuyển",
        createdAt: "2026-02-26T14:30:00.000Z",
      },
    ],
  },
  {
    code: "DH-881034",
    status: "delivered",
    paymentMethod: "online",
    paymentStatus: "paid",
    subtotal: 249000,
    shippingFee: 30000,
    total: 279000,
    recipientName: "Trần Hoàng Nam",
    phone: "0912345678",
    province: "Hà Nội",
    addressLine: "45 Thái Hà, Đống Đa",
    createdAt: "2026-02-18T14:20:00.000Z",
    items: [
      {
        variantId: 801,
        productName: "Cáp sạc USB-C to USB-C 240W bọc sợi Kevlar 2m",
        variantLabel: "240W PD 3.1 · 2.0m",
        sku: "TG-CBL240-2M",
        imageUrl:
          "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80",
        unitPrice: 249000,
        quantity: 1,
      },
    ],
    events: [
      {
        fromStatus: null,
        toStatus: "pending",
        note: "Đơn hàng được tạo",
        createdAt: "2026-02-18T14:20:00.000Z",
      },
      {
        fromStatus: "pending",
        toStatus: "confirmed",
        createdAt: "2026-02-18T15:00:00.000Z",
      },
      {
        fromStatus: "confirmed",
        toStatus: "shipping",
        createdAt: "2026-02-19T08:10:00.000Z",
      },
      {
        fromStatus: "shipping",
        toStatus: "delivered",
        note: "Giao hàng thành công",
        createdAt: "2026-02-19T16:45:00.000Z",
      },
    ],
  },
  {
    code: "DH-754912",
    status: "cancelled",
    paymentMethod: "cod",
    paymentStatus: "unpaid",
    subtotal: 790000,
    shippingFee: 0,
    total: 790000,
    recipientName: "Lê Gia Huy",
    phone: "0987654321",
    province: "Đà Nẵng",
    addressLine: "18 Bạch Đằng, Hải Châu",
    note: "Đổi sang mẫu dung lượng cao hơn",
    createdAt: "2026-02-10T10:05:00.000Z",
    items: [
      {
        variantId: 401,
        productName: "Pin sạc dự phòng MagSafe Magnetic Mini 10.000mAh",
        variantLabel: "10.000mAh · 15W MagSafe",
        sku: "TG-MAGMINI-10K",
        imageUrl: "/images/powerbank-mini.jpg",
        unitPrice: 790000,
        quantity: 1,
      },
    ],
    events: [
      {
        fromStatus: null,
        toStatus: "pending",
        note: "Đơn hàng được tạo",
        createdAt: "2026-02-10T10:05:00.000Z",
      },
      {
        fromStatus: "pending",
        toStatus: "cancelled",
        note: "Khách hàng hủy đơn",
        createdAt: "2026-02-10T10:30:00.000Z",
      },
    ],
  },
];

let cachedRawOrders: string | null = null;
let cachedParsedOrders: OrderRecord[] = SAMPLE_ORDERS;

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
  if (typeof window === "undefined") return SAMPLE_ORDERS;
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return SAMPLE_ORDERS;
    if (raw === cachedRawOrders) return cachedParsedOrders;
    cachedRawOrders = raw;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      cachedParsedOrders = SAMPLE_ORDERS;
      return SAMPLE_ORDERS;
    }
    cachedParsedOrders = normalizeOrders(parsed);
    return cachedParsedOrders;
  } catch {
    return SAMPLE_ORDERS;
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
  const handleStorage = (e: StorageEvent) => {
    if (e.key === ORDERS_STORAGE_KEY) callback();
  };
  window.addEventListener(ORDERS_EVENT, callback);
  window.addEventListener("storage", handleStorage);
  return () => {
    window.removeEventListener(ORDERS_EVENT, callback);
    window.removeEventListener("storage", handleStorage);
  };
}

function getServerSnapshot(): OrderRecord[] {
  return SAMPLE_ORDERS;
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
    const target = current.find((o) => o.code === code);
    if (!target || !canTransition(target.status, "cancelled", "customer")) {
      return false;
    }

    const nowIso = new Date().toISOString();
    const next = current.map((o) =>
      o.code === code
        ? {
            ...o,
            status: "cancelled" as const,
            events: [
              ...o.events,
              {
                fromStatus: o.status,
                toStatus: "cancelled" as const,
                note: reason?.trim() || "Khách hàng hủy đơn",
                createdAt: nowIso,
              },
            ],
          }
        : o,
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
