import type { BadgeVariant } from "@/components/ui/badge";
import type { OrderStatus, OrderStatusEventRecord } from "./order-types";
import type { CartEntry } from "@/features/product/hooks/use-cart";
import {
  getPrimaryImage,
  getVariantLabel,
} from "@/features/product/data/tech-products";

export const ORDER_STATUS_BADGE: Record<OrderStatus, BadgeVariant> = {
  pending: "default",
  confirmed: "brand",
  shipping: "cyan",
  delivered: "green",
  cancelled: "red",
};

export function formatOrderDate(iso: string): string {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date(iso));
}

export interface DeliveryEstimate {
  from: Date;
  to: Date;
}

function addBusinessDaysFromVietnamDate(iso: string, businessDays: number) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(iso));
  const getPart = (type: Intl.DateTimeFormatPartTypes) => {
    const value = parts.find((part) => part.type === type)?.value;
    if (!value) throw new Error(`Missing ${type} in delivery date.`);
    return Number(value);
  };
  const date = new Date(
    Date.UTC(getPart("year"), getPart("month") - 1, getPart("day")),
  );

  while (businessDays > 0) {
    date.setUTCDate(date.getUTCDate() + 1);
    if (date.getUTCDay() !== 0 && date.getUTCDay() !== 6) {
      businessDays -= 1;
    }
  }

  return date;
}

export function getDeliveryEstimate(
  events: OrderStatusEventRecord[],
): DeliveryEstimate | null {
  const confirmedEvent = events.find((event) => event.toStatus === "confirmed");
  if (!confirmedEvent) return null;

  return {
    from: addBusinessDaysFromVietnamDate(confirmedEvent.createdAt, 3),
    to: addBusinessDaysFromVietnamDate(confirmedEvent.createdAt, 5),
  };
}

export function formatDeliveryEstimate(estimate: DeliveryEstimate): string {
  const formatter = new Intl.DateTimeFormat("vi-VN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  return `${formatter.format(estimate.from)} – ${formatter.format(estimate.to)}`;
}

export interface CheckoutStockIssue {
  variantId: number;
  productName: string;
  variantLabel: string;
  requested: number;
  available: number;
  reason: "hidden" | "out_of_stock" | "insufficient_stock";
}

export interface CheckoutOrderItem {
  variantId: number;
  productName: string;
  variantLabel: string;
  sku: string;
  imageUrl: string | null;
  quantity: number;
  unitPrice: number;
}

export function collectCheckoutStockIssues(
  items: CartEntry[],
): CheckoutStockIssue[] {
  const issues: CheckoutStockIssue[] = [];

  for (const item of items) {
    const variantLabel = getVariantLabel(item.variant);

    if (item.isHidden) {
      issues.push({
        variantId: item.variant.id,
        productName: item.product.name,
        variantLabel,
        requested: item.quantity,
        available: 0,
        reason: "hidden",
      });
    } else if (item.variant.stock <= 0) {
      issues.push({
        variantId: item.variant.id,
        productName: item.product.name,
        variantLabel,
        requested: item.quantity,
        available: 0,
        reason: "out_of_stock",
      });
    } else if (item.quantity > item.variant.stock) {
      issues.push({
        variantId: item.variant.id,
        productName: item.product.name,
        variantLabel,
        requested: item.quantity,
        available: item.variant.stock,
        reason: "insufficient_stock",
      });
    }
  }

  return issues;
}

export function buildCheckoutItems(items: CartEntry[]): CheckoutOrderItem[] {
  return items.map((item) => {
    const primaryImage = getPrimaryImage(item.product);
    return {
      variantId: item.variant.id,
      productName: item.product.name,
      variantLabel: getVariantLabel(item.variant),
      sku: item.variant.sku,
      imageUrl: item.variant.imageUrl ?? primaryImage.url ?? null,
      quantity: item.quantity,
      unitPrice: item.variant.price,
    };
  });
}
