"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import type { ProductVariant } from "@/db/schema/catalog";
import { MAX_QTY_PER_LINE } from "@/db/schema/rules";
import {
  TECH_PRODUCTS,
  type ProductWithDetails,
} from "../data/tech-products";
import { useState } from "react";

const CART_STORAGE_KEY = "techgear_cart_v1";
const CART_EVENT = "techgear:cart-updated";

export interface StoredCartItem {
  variantId: number;
  quantity: number;
  priceAtAdd: number;
}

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

const EMPTY_CART: StoredCartItem[] = [];
let cachedRawCart: string | null = null;
let cachedParsedCart: StoredCartItem[] = EMPTY_CART;

function readStoredCart(): StoredCartItem[] {
  if (typeof window === "undefined") return EMPTY_CART;
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (raw === cachedRawCart) return cachedParsedCart;
    cachedRawCart = raw;
    if (!raw) {
      cachedParsedCart = EMPTY_CART;
      return EMPTY_CART;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      cachedParsedCart = EMPTY_CART;
      return EMPTY_CART;
    }
    cachedParsedCart = parsed.filter(
      (item): item is StoredCartItem =>
        typeof item === "object" &&
        item !== null &&
        typeof item.variantId === "number" &&
        typeof item.quantity === "number" &&
        typeof item.priceAtAdd === "number" &&
        item.quantity > 0,
    );
    return cachedParsedCart;
  } catch {
    return EMPTY_CART;
  }
}

function writeStoredCart(items: StoredCartItem[]) {
  if (typeof window === "undefined") return;
  const serialized = JSON.stringify(items);
  cachedRawCart = serialized;
  cachedParsedCart = items;
  window.localStorage.setItem(CART_STORAGE_KEY, serialized);
  window.dispatchEvent(new Event(CART_EVENT));
}

function subscribeCart(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const handleStorage = (e: StorageEvent) => {
    if (e.key === CART_STORAGE_KEY) callback();
  };
  window.addEventListener(CART_EVENT, callback);
  window.addEventListener("storage", handleStorage);
  return () => {
    window.removeEventListener(CART_EVENT, callback);
    window.removeEventListener("storage", handleStorage);
  };
}

function getServerSnapshot(): StoredCartItem[] {
  return EMPTY_CART;
}

export function useCart(products: ProductWithDetails[] = TECH_PRODUCTS) {
  const storedItems = useSyncExternalStore(
    subscribeCart,
    readStoredCart,
    getServerSnapshot,
  );
  const [cartOpen, setCartOpen] = useState(false);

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

  const addVariantToCart = useCallback(
    (variantId: number, quantity = 1) => {
      const found = variantLookup.get(variantId);
      if (
        !found ||
        !found.product.isActive ||
        !found.variant.isActive ||
        found.variant.stock <= 0 ||
        quantity <= 0
      ) {
        return;
      }

      const maxAllowed = Math.min(MAX_QTY_PER_LINE, found.variant.stock);
      const current = readStoredCart();
      const existing = current.find((item) => item.variantId === variantId);

      const next = existing
        ? current.map((item) =>
            item.variantId === variantId
              ? {
                  ...item,
                  quantity: Math.min(item.quantity + quantity, maxAllowed),
                }
              : item,
          )
        : [
            ...current,
            {
              variantId,
              quantity: Math.min(quantity, maxAllowed),
              priceAtAdd: found.variant.price,
            },
          ];

      writeStoredCart(next);
    },
    [variantLookup],
  );

  const updateQuantity = useCallback(
    (variantId: number, delta: number) => {
      const found = variantLookup.get(variantId);
      const maxAllowed = found
        ? Math.min(MAX_QTY_PER_LINE, Math.max(0, found.variant.stock))
        : MAX_QTY_PER_LINE;

      const current = readStoredCart();
      const next = current
        .map((item) => {
          if (item.variantId !== variantId) return item;
          const nextQty = Math.min(item.quantity + delta, maxAllowed);
          return { ...item, quantity: nextQty };
        })
        .filter((item) => item.quantity > 0);

      writeStoredCart(next);
    },
    [variantLookup],
  );

  const setVariantQuantity = useCallback(
    (variantId: number, nextQuantity: number) => {
      const found = variantLookup.get(variantId);
      if (!found || !found.product.isActive || !found.variant.isActive) return;

      const maxAllowed = Math.min(MAX_QTY_PER_LINE, found.variant.stock);
      const clamped = Math.min(Math.max(0, Math.floor(nextQuantity)), maxAllowed);
      const current = readStoredCart();
      const next =
        clamped <= 0
          ? current.filter((item) => item.variantId !== variantId)
          : current.map((item) =>
              item.variantId === variantId
                ? { ...item, quantity: clamped }
                : item,
            );

      writeStoredCart(next);
    },
    [variantLookup],
  );

  const removeVariant = useCallback((variantId: number) => {
    const next = readStoredCart().filter(
      (item) => item.variantId !== variantId,
    );
    writeStoredCart(next);
  }, []);

  const clearCart = useCallback(() => {
    writeStoredCart([]);
  }, []);

  const items = useMemo<CartEntry[]>(() => {
    return storedItems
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
        const exceedsStock = maxAllowed > 0 && entry.quantity > maxAllowed;
        const priceChanged = variant.price !== entry.priceAtAdd;

        return {
          product,
          variant,
          quantity: entry.quantity,
          priceAtAdd: entry.priceAtAdd,
          maxAllowed,
          isHidden,
          isOutOfStock,
          exceedsStock,
          priceChanged,
        };
      })
      .filter((entry): entry is CartEntry => Boolean(entry));
  }, [storedItems, variantLookup]);

  const quantities = useMemo(() => {
    const record: Record<number, number> = {};
    for (const item of items) {
      record[item.variant.id] = item.quantity;
    }
    return record;
  }, [items]);

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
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
        const effectiveQty = Math.min(item.quantity, item.maxAllowed);
        return sum + item.variant.price * effectiveQty;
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
    quantities,
    items,
    totalCount,
    activeCount,
    subtotal,
    hasIssues,
    cartOpen,
    setCartOpen,
    addVariantToCart,
    updateQuantity,
    setVariantQuantity,
    removeVariant,
    clearCart,
  };
}
