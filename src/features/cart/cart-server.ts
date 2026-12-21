import { createHash, randomBytes } from "node:crypto";
import { and, asc, eq, gt, sql } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { db } from "@/db/db";
import { cartItems, guestCartItems, guestCarts } from "@/db/schema/sales";
import { auth } from "@/lib/auth/auth";
import type { CartOwner, StoredCartItem } from "./cart-types";
import { connection } from "next/server";

const GUEST_CART_COOKIE = "techgear_guest_cart";
const GUEST_CART_MAX_AGE = 60 * 60 * 24 * 30;

function hashGuestToken(token: string): string | null {
  if (!/^[a-f0-9]{64}$/.test(token)) return null;
  return createHash("sha256").update(token).digest("hex");
}

async function mergeGuestCartIntoUser(
  userId: string,
  guestCartId: string,
): Promise<void> {
  await db.transaction(async (tx) => {
    await tx.execute(
      sql`select ${guestCarts.id} from ${guestCarts} where ${guestCarts.id} = ${guestCartId} for update`,
    );
    const [guestCart] = await tx
      .select({ id: guestCarts.id, expiresAt: guestCarts.expiresAt })
      .from(guestCarts)
      .where(eq(guestCarts.id, guestCartId))
      .limit(1);

    if (!guestCart) return;
    if (guestCart.expiresAt <= new Date()) {
      await tx.delete(guestCarts).where(eq(guestCarts.id, guestCartId));
      return;
    }

    const items = await tx
      .select({
        variantId: guestCartItems.variantId,
        quantity: guestCartItems.quantity,
        priceAtAdd: guestCartItems.priceAtAdd,
      })
      .from(guestCartItems)
      .where(eq(guestCartItems.cartId, guestCartId));

    for (const item of items) {
      await tx
        .insert(cartItems)
        .values({ userId, ...item })
        .onConflictDoUpdate({
          target: [cartItems.userId, cartItems.variantId],
          set: {
            quantity: sql`least(${cartItems.quantity} + ${item.quantity}, 10)`,
          },
        });
    }

    await tx.delete(guestCarts).where(eq(guestCarts.id, guestCartId));
  });
}

async function getValidGuestCartId(
  token: string | undefined,
): Promise<string | null> {
  if (!token) return null;
  const cartId = hashGuestToken(token);
  if (!cartId) return null;
  const [cart] = await db
    .select({ id: guestCarts.id })
    .from(guestCarts)
    .where(and(eq(guestCarts.id, cartId), gt(guestCarts.expiresAt, new Date())))
    .limit(1);
  return cart?.id ?? null;
}

export async function getCartOwner({
  createGuest = false,
}: {
  createGuest?: boolean;
} = {}): Promise<CartOwner> {
  const [cookieStore, requestHeaders] = await Promise.all([
    cookies(),
    headers(),
  ]);
  const session = await auth.api.getSession({ headers: requestHeaders });
  const token = cookieStore.get(GUEST_CART_COOKIE)?.value;
  const guestCartId = hashGuestToken(token ?? "");

  if (session) {
    if (guestCartId) {
      await mergeGuestCartIntoUser(session.user.id, guestCartId);
    }
    return { kind: "user", userId: session.user.id };
  }

  const validCartId = await getValidGuestCartId(token);
  if (validCartId) {
    if (createGuest) {
      const expiresAt = new Date(Date.now() + GUEST_CART_MAX_AGE * 1000);
      await db
        .update(guestCarts)
        .set({ expiresAt })
        .where(eq(guestCarts.id, validCartId));
      cookieStore.set(GUEST_CART_COOKIE, token!, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: GUEST_CART_MAX_AGE,
      });
    }
    return { kind: "guest", cartId: validCartId };
  }

  if (!createGuest) return { kind: "guest", cartId: null };

  const newToken = randomBytes(32).toString("hex");
  const newCartId = hashGuestToken(newToken);
  if (!newCartId) throw new Error("Không thể tạo mã giỏ hàng khách.");

  await db.insert(guestCarts).values({
    id: newCartId,
    expiresAt: new Date(Date.now() + GUEST_CART_MAX_AGE * 1000),
  });
  cookieStore.set(GUEST_CART_COOKIE, newToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: GUEST_CART_MAX_AGE,
  });

  return { kind: "guest", cartId: newCartId };
}

export async function getCartItemsForOwner(
  owner: CartOwner,
): Promise<StoredCartItem[]> {
  if (owner.kind === "user") {
    return db
      .select({
        variantId: cartItems.variantId,
        quantity: cartItems.quantity,
        priceAtAdd: cartItems.priceAtAdd,
      })
      .from(cartItems)
      .where(eq(cartItems.userId, owner.userId))
      .orderBy(asc(cartItems.createdAt));
  }
  if (!owner.cartId) return [];

  return db
    .select({
      variantId: guestCartItems.variantId,
      quantity: guestCartItems.quantity,
      priceAtAdd: guestCartItems.priceAtAdd,
    })
    .from(guestCartItems)
    .where(eq(guestCartItems.cartId, owner.cartId))
    .orderBy(asc(guestCartItems.createdAt));
}

export async function getInitialCartItems(): Promise<StoredCartItem[]> {
  await connection();
  const owner = await getCartOwner();
  return getCartItemsForOwner(owner);
}
