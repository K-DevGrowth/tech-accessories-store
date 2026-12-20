"use client";

import { useMemo } from "react";
import type { ProductVariant } from "@/db/schema/catalog";
import { MAX_QTY_PER_LINE } from "@/db/schema/rules";
import type { ProductWithDetails } from "../../product/data/tech-products";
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

  const variantLookup = useMemo(() => {
    const map = new Map<
      number,
      { product: ProductWithDetails; variant: ProductVariant }
    >();
    for (const product of products) {
      for (const variant of product.variants) {
        map.set(variant.id, { product, variant });
      }
    }
    return map;
  }, [products]);

  const items = useMemo<CartEntry[]>(() => {
    return context.storedItems
      .map((entry) => {
        const found = variantLookup.get(entry.variantId);
        if (!found) return null;

        const { product, variant } = found;
        const isHidden = !product.isActive || !variant.isActive;
        const isOutOfStock = !isHidden && variant.stock <= 0;
        const maxAllowed =
          isHidden || isOutOfStock
            ? 0
            : Math.min(MAX_QTY_PER_LINE, variant.stock);

        return {
          product,
          variant,
          quantity: entry.quantity,
          priceAtAdd: entry.priceAtAdd,
          maxAllowed,
          isHidden,
          isOutOfStock,
          exceedsStock: maxAllowed > 0 && entry.quantity > maxAllowed,
          priceChanged: variant.price !== entry.priceAtAdd,
        };
      })
      .filter((entry): entry is CartEntry => Boolean(entry));
  }, [context.storedItems, variantLookup]);

  const quantities = useMemo(() => {
    const record: Record<number, number> = {};
    for (const item of items) {
      record[item.variant.id] = item.quantity;
    }
    return record;
  }, [items]);

  const totalCount = useMemo(
    () => context.storedItems.reduce((sum, item) => sum + item.quantity, 0),
    [context.storedItems],
  );
  const activeCount = useMemo(
    () =>
      items.reduce((sum, item) => {
        if (item.isHidden || item.isOutOfStock) return sum;
        return sum + Math.min(item.quantity, item.maxAllowed);
      }, 0),
    [items],
  );
  const subtotal = useMemo(
    () =>
      items.reduce((sum, item) => {
        if (item.isHidden || item.isOutOfStock) return sum;
        return (
          sum + item.variant.price * Math.min(item.quantity, item.maxAllowed)
        );
      }, 0),
    [items],
  );
  const hasIssues = useMemo(
    () =>
      items.some(
        (item) =>
          item.isHidden ||
          item.isOutOfStock ||
          item.exceedsStock ||
          item.priceChanged,
      ),
    [items],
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
