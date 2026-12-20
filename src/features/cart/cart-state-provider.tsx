import type { ReactNode } from "react";
import { getInitialCartItems } from "./cart-server";
import { CartProvider } from "./cart-provider";

export async function CartStateProvider({ children }: { children: ReactNode }) {
  const initialItems = await getInitialCartItems();

  return (
    <CartProvider
      key={JSON.stringify(initialItems)}
      initialItems={initialItems}
    >
      {children}
    </CartProvider>
  );
}
