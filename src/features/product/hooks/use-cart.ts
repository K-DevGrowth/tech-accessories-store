"use client";

import { useMemo, useState } from "react";
import type { ProductVariant } from "@/db/schema/catalog";
import { MAX_QTY_PER_LINE } from "@/db/schema/rules";
import {
  TECH_PRODUCTS,
  type ProductWithDetails,
} from "../data/tech-products";

export interface CartEntry {
  product: ProductWithDetails;
  variant: ProductVariant;
  quantity: number;
}

export function useCart(products: ProductWithDetails[] = TECH_PRODUCTS) {
  const [quantities, setQuantities] = useState<Record<number, number>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutNote, setCheckoutNote] = useState<string | null>(null);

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

  const addVariantToCart = (variantId: number, quantity = 1) => {
    const found = variantLookup.get(variantId);
    if (
      !found ||
      !found.variant.isActive ||
      found.variant.stock <= 0 ||
      quantity <= 0
    ) {
      return;
    }

    const maxAllowed = Math.min(MAX_QTY_PER_LINE, found.variant.stock);
    setQuantities((prev) => {
      const current = prev[variantId] ?? 0;
      return {
        ...prev,
        [variantId]: Math.min(current + quantity, maxAllowed),
      };
    });
    setCheckoutNote(null);
  };

  const updateQuantity = (variantId: number, delta: number) => {
    const found = variantLookup.get(variantId);
    const maxAllowed = found
      ? Math.min(MAX_QTY_PER_LINE, found.variant.stock)
      : MAX_QTY_PER_LINE;

    setQuantities((prev) => {
      const next = Math.min((prev[variantId] ?? 0) + delta, maxAllowed);
      if (next <= 0) {
        const rest = { ...prev };
        delete rest[variantId];
        return rest;
      }
      return { ...prev, [variantId]: next };
    });
  };

  const items = useMemo<CartEntry[]>(() => {
    return Object.entries(quantities)
      .map(([variantIdStr, quantity]) => {
        const found = variantLookup.get(Number(variantIdStr));
        if (!found || quantity <= 0) return null;
        return {
          product: found.product,
          variant: found.variant,
          quantity,
        };
      })
      .filter((entry): entry is CartEntry => Boolean(entry));
  }, [quantities, variantLookup]);

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  const subtotal = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + item.variant.price * item.quantity,
        0,
      ),
    [items],
  );

  return {
    quantities,
    items,
    totalCount,
    subtotal,
    cartOpen,
    setCartOpen,
    checkoutNote,
    setCheckoutNote,
    addVariantToCart,
    updateQuantity,
  };
}
