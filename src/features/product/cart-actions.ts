"use server";

import { and, eq, sql } from "drizzle-orm";
import z from "zod";
import { db } from "@/db/db";
import { productVariants, products } from "@/db/schema/catalog";
import { cartItems, guestCartItems } from "@/db/schema/sales";
import { getActionError, type ActionResult } from "@/lib/action-result";
import { MAX_QTY_PER_LINE } from "@/db/schema/rules";
import {
  getCartItemsForOwner,
  getCartOwner,
} from "./cart-server";
import type { CartOwner, StoredCartItem } from "./cart-types";

const VariantIdSchema = z.number().int().positive();
const AddCartItemSchema = z.object({
  variantId: VariantIdSchema,
  quantity: z.number().int().min(1).max(MAX_QTY_PER_LINE),
});
const SetCartQuantitySchema = z.object({
  variantId: VariantIdSchema,
  quantity: z.number().int().min(0).max(MAX_QTY_PER_LINE),
});
const ChangeCartQuantitySchema = z.object({
  variantId: VariantIdSchema,
  delta: z.number().int().min(-MAX_QTY_PER_LINE).max(MAX_QTY_PER_LINE).refine((value) => value !== 0),
});

interface PurchasableVariant {
  id: number;
  price: number;
  stock: number;
  active: boolean;
  productActive: boolean;
}

function failure(error: string): ActionResult<StoredCartItem[]> {
  return { success: false, error };
}

async function loadPurchasableVariant(
  variantId: number,
): Promise<
  | { success: true; variant: PurchasableVariant }
  | { success: false; error: string }
> {
  const [variant] = await db
    .select({
      id: productVariants.id,
      price: productVariants.price,
      stock: productVariants.stock,
      active: productVariants.isActive,
      productActive: products.isActive,
    })
    .from(productVariants)
    .innerJoin(products, eq(productVariants.productId, products.id))
    .where(eq(productVariants.id, variantId))
    .limit(1);

  if (!variant || !variant.active || !variant.productActive) {
    return { success: false, error: "Sản phẩm đã ngừng kinh doanh." };
  }
  if (variant.stock <= 0) {
    return { success: false, error: "Sản phẩm hiện đã hết hàng." };
  }
  return { success: true, variant };
}

async function readMutationResult(
  owner: CartOwner,
): Promise<ActionResult<StoredCartItem[]>> {
  return { success: true, data: await getCartItemsForOwner(owner) };
}

export async function addCartItem(
  input: unknown,
): Promise<ActionResult<StoredCartItem[]>> {
  let owner: CartOwner | undefined;
  try {
    const data = AddCartItemSchema.parse(input);
    const result = await loadPurchasableVariant(data.variantId);
    if (!result.success) return failure(result.error);

    owner = await getCartOwner({ createGuest: true });
    const maxAllowed = Math.min(MAX_QTY_PER_LINE, result.variant.stock);
    const quantity = Math.min(data.quantity, maxAllowed);

    if (owner.kind === "user") {
      await db
        .insert(cartItems)
        .values({
          userId: owner.userId,
          variantId: data.variantId,
          quantity,
          priceAtAdd: result.variant.price,
        })
        .onConflictDoUpdate({
          target: [cartItems.userId, cartItems.variantId],
          set: {
            quantity: sql`least(${cartItems.quantity} + ${quantity}, ${maxAllowed})`,
          },
        });
    } else if (owner.cartId) {
      await db
        .insert(guestCartItems)
        .values({
          cartId: owner.cartId,
          variantId: data.variantId,
          quantity,
          priceAtAdd: result.variant.price,
        })
        .onConflictDoUpdate({
          target: [guestCartItems.cartId, guestCartItems.variantId],
          set: {
            quantity: sql`least(${guestCartItems.quantity} + ${quantity}, ${maxAllowed})`,
          },
        });
    }

    return await readMutationResult(owner);
  } catch (error) {
    console.error(error);
    return failure(
      getActionError(error, "Không thể thêm sản phẩm vào giỏ hàng."),
    );
  }
}

export async function setCartItemQuantity(
  input: unknown,
): Promise<ActionResult<StoredCartItem[]>> {
  let owner: CartOwner | undefined;
  try {
    const data = SetCartQuantitySchema.parse(input);
    owner = await getCartOwner({ createGuest: data.quantity > 0 });

    if (data.quantity === 0) {
      if (owner.kind === "user") {
        await db
          .delete(cartItems)
          .where(
            and(
              eq(cartItems.userId, owner.userId),
              eq(cartItems.variantId, data.variantId),
            ),
          );
      } else if (owner.cartId) {
        await db
          .delete(guestCartItems)
          .where(
            and(
              eq(guestCartItems.cartId, owner.cartId),
              eq(guestCartItems.variantId, data.variantId),
            ),
          );
      }
      return await readMutationResult(owner);
    }

    const result = await loadPurchasableVariant(data.variantId);
    if (!result.success) return failure(result.error);
    const quantity = Math.min(
      data.quantity,
      MAX_QTY_PER_LINE,
      result.variant.stock,
    );

    if (owner.kind === "user") {
      await db
        .insert(cartItems)
        .values({
          userId: owner.userId,
          variantId: data.variantId,
          quantity,
          priceAtAdd: result.variant.price,
        })
        .onConflictDoUpdate({
          target: [cartItems.userId, cartItems.variantId],
          set: { quantity },
        });
    } else if (owner.cartId) {
      await db
        .insert(guestCartItems)
        .values({
          cartId: owner.cartId,
          variantId: data.variantId,
          quantity,
          priceAtAdd: result.variant.price,
        })
        .onConflictDoUpdate({
          target: [guestCartItems.cartId, guestCartItems.variantId],
          set: { quantity },
        });
    }

    return await readMutationResult(owner);
  } catch (error) {
    console.error(error);
    return failure(
      getActionError(error, "Không thể cập nhật số lượng sản phẩm."),
    );
  }
}

export async function changeCartItemQuantity(
  input: unknown,
): Promise<ActionResult<StoredCartItem[]>> {
  let owner: CartOwner | undefined;
  try {
    const data = ChangeCartQuantitySchema.parse(input);
    owner = await getCartOwner();
    if (owner.kind === "guest" && !owner.cartId) {
      return { success: true, data: [] };
    }

    const result = await loadPurchasableVariant(data.variantId);
    if (!result.success) return failure(result.error);
    const maxAllowed = Math.min(MAX_QTY_PER_LINE, result.variant.stock);

    if (owner.kind === "user") {
      await db
        .update(cartItems)
        .set({
          quantity: sql`greatest(1, least(${cartItems.quantity} + ${data.delta}, ${maxAllowed}))`,
        })
        .where(
          and(
            eq(cartItems.userId, owner.userId),
            eq(cartItems.variantId, data.variantId),
          ),
        );
    } else if (owner.cartId) {
      await db
        .update(guestCartItems)
        .set({
          quantity: sql`greatest(1, least(${guestCartItems.quantity} + ${data.delta}, ${maxAllowed}))`,
        })
        .where(
          and(
            eq(guestCartItems.cartId, owner.cartId),
            eq(guestCartItems.variantId, data.variantId),
          ),
        );
    }

    return await readMutationResult(owner);
  } catch (error) {
    console.error(error);
    return failure(
      getActionError(error, "Không thể thay đổi số lượng sản phẩm."),
    );
  }
}

export async function removeCartItem(
  variantIdInput: unknown,
): Promise<ActionResult<StoredCartItem[]>> {
  let owner: CartOwner | undefined;
  try {
    const variantId = VariantIdSchema.parse(variantIdInput);
    owner = await getCartOwner();
    if (owner.kind === "user") {
      await db
        .delete(cartItems)
        .where(
          and(
            eq(cartItems.userId, owner.userId),
            eq(cartItems.variantId, variantId),
          ),
        );
    } else if (owner.cartId) {
      await db
        .delete(guestCartItems)
        .where(
          and(
            eq(guestCartItems.cartId, owner.cartId),
            eq(guestCartItems.variantId, variantId),
          ),
        );
    }
    return await readMutationResult(owner);
  } catch (error) {
    console.error(error);
    return failure(
      getActionError(error, "Không thể xóa sản phẩm khỏi giỏ hàng."),
    );
  }
}

export async function clearCartItems(): Promise<ActionResult<StoredCartItem[]>> {
  let owner: CartOwner | undefined;
  try {
    owner = await getCartOwner();
    if (owner.kind === "user") {
      await db.delete(cartItems).where(eq(cartItems.userId, owner.userId));
    } else if (owner.cartId) {
      await db
        .delete(guestCartItems)
        .where(eq(guestCartItems.cartId, owner.cartId));
    }
    return await readMutationResult(owner);
  } catch (error) {
    console.error(error);
    return failure(getActionError(error, "Không thể xóa giỏ hàng."));
  }
}
