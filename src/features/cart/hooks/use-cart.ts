"use client";

import type { ProductVariant } from "@/db/schema/catalog";
import { MAX_QTY_PER_LINE } from "@/db/schema/rules";
import type { ProductWithDetails } from "../../product/product-helpers";
import { useCartContext } from "../cart-provider";

export interface CartEntry {
  product: ProductWithDetails;
  variant: ProductVariant;
  quantity: number;
  priceAtAdd: number;
  maxAllowed: number;
  isHidden: boolean;
  isOutOfStock: boolean;
  exceedsStock: boolean;
  priceChanged: boolean;
}

export function useCart(products: ProductWithDetails[] = []) {
  const context = useCartContext();

  // Tra nhanh từ variantId sang { sản phẩm, biến thể }
  const variantLookup = new Map<
    number,
    { product: ProductWithDetails; variant: ProductVariant }
  >();
  for (const product of products) {
    for (const variant of product.variants) {
      variantLookup.set(variant.id, { product, variant });
    }
  }

  // Ghép dữ liệu giỏ (chỉ có variantId + số lượng) với thông tin sản phẩm.
  // flatMap: trả [] nghĩa là bỏ qua dòng này, trả [entry] nghĩa là giữ lại.
  const items = context.storedItems.flatMap((stored): CartEntry[] => {
    const found = variantLookup.get(stored.variantId);
    if (!found) return [];

    const { product, variant } = found;
    const isHidden = !product.isActive || !variant.isActive;
    const isOutOfStock = !isHidden && variant.stock <= 0;
    const maxAllowed =
      isHidden || isOutOfStock ? 0 : Math.min(MAX_QTY_PER_LINE, variant.stock);

    return [
      {
        product,
        variant,
        quantity: stored.quantity,
        priceAtAdd: stored.priceAtAdd,
        maxAllowed,
        isHidden,
        isOutOfStock,
        exceedsStock: maxAllowed > 0 && stored.quantity > maxAllowed,
        priceChanged: variant.price !== stored.priceAtAdd,
      },
    ];
  });

  const quantities: Record<number, number> = {};
  let activeCount = 0;
  let subtotal = 0;

  for (const item of items) {
    quantities[item.variant.id] = item.quantity;

    // Số lượng thực sự mua được. Nếu sản phẩm bị ẩn hoặc hết hàng thì
    // maxAllowed = 0 nên kết quả tự động là 0, không cần kiểm tra riêng.
    const buyable = Math.min(item.quantity, item.maxAllowed);
    activeCount += buyable;
    subtotal += item.variant.price * buyable;
  }

  const totalCount = context.storedItems.reduce(
    (sum, item) => sum + item.quantity,
    0,
  );

  const hasIssues = items.some(
    (item) =>
      item.isHidden ||
      item.isOutOfStock ||
      item.exceedsStock ||
      item.priceChanged,
  );

  return {
    ...context,
    items,
    quantities,
    totalCount,
    activeCount,
    subtotal,
    hasIssues,
  };
}
