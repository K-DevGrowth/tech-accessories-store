"use client";

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useToast } from "@/components/ui/toast-provider";
import type { ActionResult } from "@/lib/action-result";
import {
  addCartItem,
  changeCartItemQuantity,
  clearCartItems,
  removeCartItem,
  setCartItemQuantity,
} from "./cart-actions";
import type { StoredCartItem } from "./cart-types";

interface CartContextValue {
  storedItems: StoredCartItem[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addVariantToCart: (variantId: number, quantity?: number) => Promise<boolean>;
  updateQuantity: (variantId: number, delta: number) => Promise<boolean>;
  setVariantQuantity: (
    variantId: number,
    quantity: number,
  ) => Promise<boolean>;
  removeVariant: (variantId: number) => Promise<boolean>;
  clearCart: () => Promise<boolean>;
}

const CartContext = createContext<CartContextValue | null>(null);

type MutationOutcome<T> = {
  result: ActionResult<StoredCartItem[]>;
  value: T;
};

export function CartProvider({
  initialItems,
  children,
}: {
  initialItems: StoredCartItem[];
  children: ReactNode;
}) {
  const [storedItems, setStoredItems] = useState(initialItems);
  const [cartOpen, setCartOpen] = useState(false);
  const itemsRef = useRef(initialItems);
  const queue = useRef<Promise<void>>(Promise.resolve());
  const notify = useToast();

  const runMutation = useCallback(
    <T,>(
      mutation: (
        current: StoredCartItem[],
      ) => Promise<MutationOutcome<T>>,
      fallbackError: string,
    ): Promise<T | undefined> => {
      const task = queue.current.then(async () => {
        try {
          const { result, value } = await mutation(itemsRef.current);
          if (!result.success) {
            notify(result.error, "error");
            return undefined;
          }
          itemsRef.current = result.data;
          setStoredItems(result.data);
          return value;
        } catch (error) {
          console.error(error);
          notify(fallbackError, "error");
          return undefined;
        }
      });
      queue.current = task.then(
        () => undefined,
        () => undefined,
      );
      return task;
    },
    [notify],
  );

  const addVariantToCart = useCallback(
    async (variantId: number, quantity = 1) =>
      (await runMutation(
        async (current) => {
          const result = await addCartItem({ variantId, quantity });
          const previousQuantity =
            current.find((item) => item.variantId === variantId)?.quantity ??
            0;
          const nextQuantity = result.success
            ? (result.data.find((item) => item.variantId === variantId)
                ?.quantity ?? 0)
            : previousQuantity;
          return {
            result,
            value: nextQuantity > previousQuantity,
          };
        },
        "Không thể thêm sản phẩm vào giỏ hàng.",
      )) ?? false,
    [runMutation],
  );

  const updateQuantity = useCallback(
    async (variantId: number, delta: number) =>
      (await runMutation(
        async () => ({
          result: await changeCartItemQuantity({ variantId, delta }),
          value: true,
        }),
        "Không thể cập nhật số lượng sản phẩm.",
      )) ?? false,
    [runMutation],
  );

  const setVariantQuantity = useCallback(
    async (variantId: number, quantity: number) =>
      (await runMutation(
        async () => ({
          result: await setCartItemQuantity({ variantId, quantity }),
          value: true,
        }),
        "Không thể cập nhật số lượng sản phẩm.",
      )) ?? false,
    [runMutation],
  );

  const removeVariant = useCallback(
    async (variantId: number) =>
      (await runMutation(
        async () => ({
          result: await removeCartItem(variantId),
          value: true,
        }),
        "Không thể xóa sản phẩm khỏi giỏ hàng.",
      )) ?? false,
    [runMutation],
  );

  const clearCart = useCallback(
    async () =>
      (await runMutation(
        async () => ({
          result: await clearCartItems(),
          value: true,
        }),
        "Không thể xóa giỏ hàng.",
      )) ?? false,
    [runMutation],
  );

  return (
    <CartContext.Provider
      value={{
        storedItems,
        cartOpen,
        setCartOpen,
        addVariantToCart,
        updateQuantity,
        setVariantQuantity,
        removeVariant,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCartContext() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart phải được dùng trong CartProvider.");
  return context;
}
