import type { BadgeVariant } from "@/components/ui/badge";
import type { OrderStatus } from "./hooks/use-orders";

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
