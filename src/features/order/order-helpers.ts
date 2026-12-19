import type { BadgeVariant } from "@/components/ui/badge";
import type { OrderStatus } from "./hooks/use-orders";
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
