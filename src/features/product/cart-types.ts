export interface StoredCartItem {
  variantId: number;
  quantity: number;
  priceAtAdd: number;
}

export type CartOwner =
  | { kind: "user"; userId: string }
  | { kind: "guest"; cartId: string | null };
