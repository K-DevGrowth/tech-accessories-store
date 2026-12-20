"use server";

import { desc, eq } from "drizzle-orm";
import { headers } from "next/headers";
import { db } from "@/db/db";
import { addresses } from "@/db/schema";
import { type ActionResult, getActionError } from "@/lib/action-result";
import { auth } from "@/lib/auth/auth";

export type SavedAddress = Pick<
  typeof addresses.$inferSelect,
  "id" | "recipientName" | "phone" | "province" | "addressLine" | "isDefault"
>;

export async function getSavedAddresses(): Promise<
  ActionResult<SavedAddress[]>
> {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) {
      return {
        success: false,
        error: "Vui lòng đăng nhập để quản lý địa chỉ.",
      };
    }

    const savedAddresses = await db
      .select({
        id: addresses.id,
        recipientName: addresses.recipientName,
        phone: addresses.phone,
        province: addresses.province,
        addressLine: addresses.addressLine,
        isDefault: addresses.isDefault,
      })
      .from(addresses)
      .where(eq(addresses.userId, session.user.id))
      .orderBy(desc(addresses.isDefault), desc(addresses.createdAt));

    return { success: true, data: savedAddresses };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      error: getActionError(error, "Không thể tải sổ địa chỉ."),
    };
  }
}
