"use server";

import { and, asc, eq } from "drizzle-orm";
import { headers } from "next/headers";
import z from "zod";
import { db } from "@/db/db";
import { addresses } from "@/db/schema";
import { getActionError, type ActionResult } from "@/lib/action-result";
import { auth } from "@/lib/auth/auth";
import { VIETNAM_PROVINCES } from "@/lib/vietnam-provinces";
import type { SavedAddress } from "./address-queries";

const AddressSchema = z.object({
  recipientName: z.string().trim().min(1).max(100),
  phone: z
    .string()
    .trim()
    .regex(/^\d{10}$/, "Số điện thoại phải gồm đúng 10 chữ số."),
  province: z.enum(VIETNAM_PROVINCES),
  addressLine: z.string().trim().min(1).max(300),
  isDefault: z.boolean(),
});

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) throw new Error("AUTH_REQUIRED");
  return session.user.id;
}

function getAddressActionError(error: unknown, fallback: string) {
  if (error instanceof Error && error.message === "AUTH_REQUIRED") {
    return "Vui lòng đăng nhập để quản lý địa chỉ.";
  }
  console.error(error);
  return getActionError(error, fallback);
}

export async function createSavedAddress(
  input: unknown,
): Promise<ActionResult<SavedAddress>> {
  try {
    const userId = await getUserId();
    const data = AddressSchema.parse(input);
    const savedAddress = await db.transaction(async (tx) => {
      const existing = await tx
        .select({ id: addresses.id })
        .from(addresses)
        .where(eq(addresses.userId, userId))
        .limit(1);
      const isDefault = data.isDefault || existing.length === 0;

      if (isDefault) {
        await tx
          .update(addresses)
          .set({ isDefault: false })
          .where(eq(addresses.userId, userId));
      }

      const [created] = await tx
        .insert(addresses)
        .values({ ...data, isDefault, userId })
        .returning({
          id: addresses.id,
          recipientName: addresses.recipientName,
          phone: addresses.phone,
          province: addresses.province,
          addressLine: addresses.addressLine,
          isDefault: addresses.isDefault,
        });

      return created;
    });

    return { success: true, data: savedAddress };
  } catch (error) {
    return {
      success: false,
      error: getAddressActionError(error, "Không thể lưu địa chỉ."),
    };
  }
}

export async function setDefaultSavedAddress(
  id: number,
): Promise<ActionResult> {
  try {
    const userId = await getUserId();
    const addressId = z.number().int().positive().parse(id);

    await db.transaction(async (tx) => {
      const [address] = await tx
        .select({ id: addresses.id })
        .from(addresses)
        .where(
          and(eq(addresses.id, addressId), eq(addresses.userId, userId)),
        )
        .limit(1);

      if (!address) throw new Error("ADDRESS_NOT_FOUND");

      await tx
        .update(addresses)
        .set({ isDefault: false })
        .where(eq(addresses.userId, userId));
      await tx
        .update(addresses)
        .set({ isDefault: true })
        .where(eq(addresses.id, addressId));
    });

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error && error.message === "ADDRESS_NOT_FOUND"
          ? "Không tìm thấy địa chỉ."
          : getAddressActionError(error, "Không thể đổi địa chỉ mặc định."),
    };
  }
}

export async function deleteSavedAddress(id: number): Promise<ActionResult> {
  try {
    const userId = await getUserId();
    const addressId = z.number().int().positive().parse(id);

    await db.transaction(async (tx) => {
      const [address] = await tx
        .select({
          id: addresses.id,
          isDefault: addresses.isDefault,
        })
        .from(addresses)
        .where(
          and(eq(addresses.id, addressId), eq(addresses.userId, userId)),
        )
        .limit(1);

      if (!address) throw new Error("ADDRESS_NOT_FOUND");

      await tx
        .delete(addresses)
        .where(and(eq(addresses.id, addressId), eq(addresses.userId, userId)));

      if (address.isDefault) {
        const [nextDefault] = await tx
          .select({ id: addresses.id })
          .from(addresses)
          .where(eq(addresses.userId, userId))
          .orderBy(asc(addresses.createdAt))
          .limit(1);

        if (nextDefault) {
          await tx
            .update(addresses)
            .set({ isDefault: true })
            .where(eq(addresses.id, nextDefault.id));
        }
      }
    });

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error && error.message === "ADDRESS_NOT_FOUND"
          ? "Không tìm thấy địa chỉ."
          : getAddressActionError(error, "Không thể xóa địa chỉ."),
    };
  }
}
