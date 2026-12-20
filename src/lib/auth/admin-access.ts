import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { db } from "@/db/db";
import { user } from "@/db/schema/auth-schema";
import { auth } from "@/lib/auth/auth";

export async function getCurrentAdminId(): Promise<string | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;

  const [currentUser] = await db
    .select({ role: user.role })
    .from(user)
    .where(eq(user.id, session.user.id))
    .limit(1);

  return currentUser?.role === "admin" ? session.user.id : null;
}
